// Makes the snapshot work offline: downloads external assets and points
// recykal.com links at the local server. Safe to run again.
import { readFile, writeFile, readdir, mkdir, access } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(entries.map((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  }));
  return nested.flat();
}

const files = [
  ...await walk(join(root, 'snapshot')),
  ...await walk(join(root, 'public', '_framer')),
].filter((file) => /\.(html|mjs|js|css|json)$/.test(file));

const assetPattern = /https:\/\/(framerusercontent\.com|fonts\.gstatic\.com|app\.framerstatic\.com)\/([\w\-./%~@+]+\.(?:png|jpe?g|webp|gif|svg|avif|mp4|webm|woff2?|ttf|otf|json|pdf))/g;
// new URL(`./x.framercms`,`https://framerusercontent.com/modules/.../y.js`)
const cmsPattern = /new URL\(`(\.\/[^`]+\.framercms)`,`(https:\/\/framerusercontent\.com\/[^`]+)`\)(\.href\.replace\(`\/modules\/`,`\/cms\/`\))?/g;

// Framer swaps /modules/ for /cms/ at runtime in some data URLs.
function cmsUrl(relative, base, swap) {
  const url = new URL(relative, base);
  if (swap) url.pathname = url.pathname.replace('/modules/', '/cms/');
  return url;
}

const downloads = new Map(); // remote URL -> local file
const contents = new Map();

for (const file of files) {
  const text = await readFile(file, 'utf8');
  contents.set(file, text);
  for (const [url, host, path] of text.matchAll(assetPattern)) {
    downloads.set(url, join(root, 'public', 'offline', host, decodeURIComponent(path)));
  }
  for (const [, relative, base, swap] of text.matchAll(cmsPattern)) {
    const url = cmsUrl(relative, base, swap);
    downloads.set(url.href, join(root, 'cms', decodeURIComponent(url.pathname)));
  }
}

const failed = new Set();
const queue = [...downloads];
let done = 0;

async function worker() {
  while (queue.length) {
    const [url, target] = queue.pop();
    try {
      await access(target);
    } catch {
      try {
        const response = await fetch(url, { signal: AbortSignal.timeout(120_000) });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        await mkdir(dirname(target), { recursive: true });
        await writeFile(target, Buffer.from(await response.arrayBuffer()));
      } catch (error) {
        failed.add(url);
        console.warn(`FAILED ${url} (${error.message})`);
      }
    }
    if (++done % 100 === 0) console.log(`${done}/${downloads.size}`);
  }
}

console.log(`Downloading ${downloads.size} assets...`);
await Promise.all(Array.from({ length: 8 }, worker));

// Canonical/SEO tags keep the real domain; everything clickable becomes local.
const sitePattern = /(rel="canonical" href="|property="og:url" content="|siteCanonicalURL:`)?https?:\/\/(?:www\.)?recykal\.com(?![\w.-])(\/?)/g;
const trackingPattern = /\?__hstc=[\w.]+(?:(?:&amp;|&)__hs\w+=[\w.]+)*/g;

let changed = 0;
for (const [file, original] of contents) {
  const text = original
    .replace(cmsPattern, (match, relative, base, swap = '') => {
      if (failed.has(cmsUrl(relative, base, swap).href)) return match;
      const { pathname } = new URL(base);
      return `new URL(\`${relative}\`,new URL(\`/cms${pathname}\`,location.origin))${swap}`;
    })
    .replace(assetPattern, (url, host, path) =>
      failed.has(url) ? url : `/offline/${host}/${path}`)
    .replace(trackingPattern, '')
    // Mistyped link in the original site.
    .replaceAll('https://recykal.com-sabka-', '/articles/sabka-')
    .replace(sitePattern, (match, seoPrefix) => (seoPrefix ? match : '/'));
  if (text !== original) {
    await writeFile(file, text);
    changed += 1;
  }
}

console.log(`Rewrote ${changed} files. Failed downloads: ${failed.size}`);

// Fetches url to target unless it is already there. Returns false on failure.
async function download(url, target) {
  try {
    await access(target);
    return true;
  } catch { /* not downloaded yet */ }
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(120_000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, Buffer.from(await response.arrayBuffer()));
    return true;
  } catch (error) {
    console.warn(`FAILED ${url} (${error.message})`);
    return false;
  }
}

async function inBatches(items, task) {
  for (let i = 0; i < items.length; i += 8) {
    await Promise.all(items.slice(i, i + 8).map(task));
  }
}

// CMS data files are binary and indexed by byte position, so every replacement
// must keep the same length. The "./" and ".." padding is dropped by browsers.
const imagePrefix = 'https://framerusercontent.com/images/';
const localImagePrefix = `/${'./'.repeat(17)}i/`; // /i/ is a rewrite in next.config.mjs
const localSitePrefix = `/..${'/.'.repeat(8)}`; // replaces https://recykal.com

for (const file of await walk(join(root, 'cms'))) {
  const original = await readFile(file, 'latin1');
  const names = new Set([...original.matchAll(/https:\/\/framerusercontent\.com\/images\/([\w-]+\.\w+)/g)]
    .map((match) => match[1]));
  const available = new Set();
  await inBatches([...names], async (name) => {
    const target = join(root, 'public', 'offline', 'framerusercontent.com', 'images', name);
    if (await download(imagePrefix + name, target)) available.add(name);
  });
  const text = original
    .replace(/https:\/\/framerusercontent\.com\/images\/([\w-]+\.\w+)/g,
      (url, name) => (available.has(name) ? localImagePrefix + name : url))
    .replace(/https:\/\/recykal\.com(?=\/)/g, localSitePrefix);
  if (text.length !== original.length) throw new Error(`Length changed: ${file}`);
  if (text !== original) await writeFile(file, text, 'latin1');
}

// Icons are imported one by one at runtime, so fetch every name in the lists.
const iconPrefix = 'https://framer.com/m/phosphor-icons/';
const iconNames = new Set();
for (const text of contents.values()) {
  if (!text.includes(iconPrefix) && !text.includes('/phosphor/')) continue;
  for (const [, list] of text.matchAll(/`((?:[A-Z]\w*\.){100,}[A-Z]\w*)`\.split\(`\.`\)/g)) {
    list.split('.').forEach((name) => iconNames.add(name));
  }
}

console.log(`Downloading ${iconNames.size} icons...`);
await inBatches([...iconNames], async (name) => {
  const target = join(root, 'public', 'offline', 'icons', `${name}.js`);
  try {
    await access(target);
    return;
  } catch { /* not downloaded yet */ }
  try {
    // The first file only re-exports the real module.
    const stub = await (await fetch(`${iconPrefix}${name}.js@0.0.57`)).text();
    const [url] = stub.match(/https:\/\/framerusercontent\.com\/modules\/[^"]+\.js/) ?? [];
    if (url) await download(url, target);
  } catch (error) {
    console.warn(`FAILED icon ${name} (${error.message})`);
  }
});

for (const file of contents.keys()) {
  const text = await readFile(file, 'utf8');
  if (text.includes(iconPrefix)) await writeFile(file, text.replaceAll(iconPrefix, '/phosphor/'));
}
console.log('Done.');

// The mobile menu button uses one icon from a second set.
const heroPrefix = 'https://framer.com/m/hero-icons/';
const heroStub = join(root, 'public', 'offline', 'hero-icons', 'MenuAlt4Outline.js');
try {
  await access(heroStub);
} catch {
  const stub = await (await fetch(`${heroPrefix}MenuAlt4Outline.js@0.0.27`)).text();
  const [url] = stub.match(/https:\/\/framerusercontent\.com\/modules\/[^"]+\.js/) ?? [];
  if (url) await download(url, heroStub);
}
for (const file of contents.keys()) {
  const text = await readFile(file, 'utf8');
  if (text.includes(heroPrefix)) await writeFile(file, text.replaceAll(heroPrefix, '/hero-icons/'));
}
