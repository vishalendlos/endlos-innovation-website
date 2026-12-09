// Clean captured metadata without touching the compiled application scripts or page copy.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

async function clean(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = join(directory, entry.name);
    if (entry.isDirectory()) { await clean(file); continue; }
    if (!entry.name.endsWith('.html')) continue;
    const original = await readFile(file, 'utf8');
    const updated = original.replace(/<head\b[^>]*>[\s\S]*?<\/head>/i, (head) => head
      .replace(/<link\b(?=[^>]*\brel\s*=\s*["']canonical["'])(?=[^>]*recykal\.com)[^>]*>\s*/gi, '')
      .replace(/<meta\b(?=[^>]*(?:property|name)\s*=\s*["']og:url["'])(?=[^>]*recykal\.com)[^>]*>\s*/gi, '')
      .replace(/<title\b([^>]*)>([\s\S]*?)<\/title>/gi, (tag, attrs, title) => `<title${attrs}>${cleanTitle(title)}</title>`)
      .replace(/<meta\b[^>]*>/gi, (tag) => /(?:property|name)\s*=\s*["'](?:og:title|twitter:title)["']/i.test(tag)
        ? tag.replace(/(content\s*=\s*)(["'])(.*?)\2/i, (_, start, quote, title) => start + quote + cleanTitle(title) + quote)
        : tag));
    if (updated !== original) await writeFile(file, updated);
  }
}

function cleanTitle(title) {
  return title.replace(/\s*[|\-–—:]\s*recykal\b/gi, '').replace(/\brecykal\b\s*[|\-–—:]?\s*/gi, '').trim() || 'Endlos';
}

await clean('snapshot');
await clean('public/offline/embeds');
