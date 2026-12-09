// Copies the apps that some pages show in an iframe into public/offline/embeds,
// then points the iframes (and the apps' recykal.com links) at the local server.
import { readFile, writeFile, readdir, mkdir } from 'node:fs/promises';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const embedsRoot = join(root, 'public', 'offline', 'embeds');

const apps = {
  home: 'https://sachinwithrecykal2-sigma.vercel.app',
  'ewaste-guide': 'https://recykal-ewaste-epr-guide-i0b37edq7-shalin4.vercel.app',
  'netlify-app': 'https://golden-tartufo-d0fd7b.netlify.app',
};

const textTypes = new Set(['.html', '.js', '.css', '.json', '.svg']);
const filePattern = /["'`(=]\s*((?:\.{0,2}\/)?[\w\-./]+\.(?:html|js|css|json|webp|png|jpe?g|svg|gif|mp3|ogg|wav|m4a|mp4|webm|woff2?|ttf|glb|pdf))(?:\?[^"'`()\s]*)?(?=["'`)\s>])/g;
// Folders the game joins file names onto at runtime.
const extraBases = ['', 'bifs/', 'bifs/assets/', 'bifs/assets/game/'];

async function get(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(60_000) });
  if (!response.ok) return null;
  // Some hosts answer unknown paths with the home page instead of a 404.
  const isHtml = (response.headers.get('content-type') ?? '').includes('text/html');
  const wantsHtml = /(\/|\.html)$/.test(new URL(url).pathname);
  if (isHtml && !wantsHtml) return null;
  return Buffer.from(await response.arrayBuffer());
}

async function save(target, data) {
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, data);
}

// Google Fonts: keep a local stylesheet and font files.
const fontSheets = new Map();
async function localFonts(url) {
  if (!fontSheets.has(url)) {
    const name = `fonts-${fontSheets.size}.css`;
    const response = await fetch(url.replaceAll('&amp;', '&'), {
      // Without a browser user agent Google returns old font formats.
      headers: { 'User-Agent': 'Mozilla/5.0 AppleWebKit/537.36 Chrome/130 Safari/537.36' },
    });
    let css = await response.text();
    for (const [font] of css.matchAll(/https:\/\/fonts\.gstatic\.com\/[^)]+/g)) {
      const path = new URL(font).pathname;
      await save(join(root, 'public', 'offline', 'fonts.gstatic.com', path), await get(font));
      css = css.replaceAll(font, `/offline/fonts.gstatic.com${path}`);
    }
    await save(join(embedsRoot, name), css);
    fontSheets.set(url, `/offline/embeds/${name}`);
  }
  return fontSheets.get(url);
}

async function localizeText(text, fileName) {
  let result = text;
  for (const [url] of text.matchAll(/https:\/\/fonts\.googleapis\.com\/css[^"')\s]+/g)) {
    result = result.replaceAll(url, await localFonts(url));
  }
  for (const [url, path] of text.matchAll(/https:\/\/framerusercontent\.com(\/images\/[\w-]+\.\w+)/g)) {
    const data = await get(url);
    if (!data) continue;
    await save(join(root, 'public', 'offline', 'framerusercontent.com', path), data);
    result = result.replaceAll(url, `/offline/framerusercontent.com${path}`);
  }
  // share.js puts the public address into messages people send, so keep it.
  if (fileName !== 'share.js') {
    result = result.replace(/https:\/\/(?:www\.)?recykal\.com(?![\w.-])\/?/g, '/');
  }
  return result;
}

// Makes local page links open in the whole tab, not inside the iframe.
const topLinks = `<script>addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(a&&!a.target&&a.getAttribute('href').charAt(0)==='/')a.target='_top'},true)</script>`;

for (const [name, origin] of Object.entries(apps)) {
  const queue = [''];
  const seen = new Set(queue);
  const itemIds = new Set();
  let saved = 0;

  const add = (path, base) => {
    const url = new URL(path, new URL(base, `${origin}/`));
    if (url.origin !== origin) return;
    const next = url.pathname.slice(1);
    if (!seen.has(next)) {
      seen.add(next);
      queue.push(next);
    }
  };

  while (queue.length) {
    const path = queue.shift();
    const data = await get(`${origin}/${path}`);
    if (!data) continue;
    const file = path === '' ? 'index.html' : decodeURIComponent(path);
    const type = extname(file);
    saved += 1;

    if (!textTypes.has(type)) {
      await save(join(embedsRoot, name, file), data);
      continue;
    }

    const text = data.toString('utf8');
    for (const [, ref] of text.matchAll(filePattern)) {
      add(ref, path);
      if (!ref.startsWith('.') && !ref.startsWith('/')) extraBases.forEach((base) => add(ref, base));
    }
    // Item pictures are named after ids in the game data.
    for (const [, id] of text.matchAll(/\bid["']?\s*:\s*["']([\w-]+)["']/g)) itemIds.add(id);
    if (path.startsWith('bifs/')) {
      for (const id of [...itemIds, 'bin_dry', 'bin_wet', 'bin_haz']) add(`bifs/assets/items/${id}.webp`, '');
    }

    let output = await localizeText(text, file.split('/').at(-1));
    if (file === 'index.html') output = output.replace('</body>', `${topLinks}</body>`);
    await save(join(embedsRoot, name, file), output);
  }
  console.log(`${name}: saved ${saved} files`);
}

// Point the iframes in the captured pages at the local copies.
async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(entries.map((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  }));
  return nested.flat();
}

let changed = 0;
for (const file of [...await walk(join(root, 'snapshot')), ...await walk(join(root, 'public', '_framer'))]) {
  const original = await readFile(file, 'utf8');
  let text = original;
  for (const [name, origin] of Object.entries(apps)) {
    text = text.replace(new RegExp(`${origin.replaceAll('.', '\\.')}/?`, 'g'), `/offline/embeds/${name}/index.html`);
  }
  if (text !== original) {
    await writeFile(file, text);
    changed += 1;
  }
}
console.log(`Rewrote ${changed} files.`);
