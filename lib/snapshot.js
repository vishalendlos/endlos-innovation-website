import { readdir, readFile } from 'node:fs/promises';
import { join, sep } from 'node:path';

const SNAPSHOT_ROOT = join(process.cwd(), 'snapshot');

// Pages that were removed from the site and must 404.
const RETIRED_PAGES = new Set(['marketplace-dc', 'recykal-market-dummy', 'recykal-market']);

export const isRetired = (slug) => RETIRED_PAGES.has(slug[0]);

export const isUnsafeSlug = (slug) =>
  slug.some((segment) => /[\\/\0]/.test(segment) || segment === '.' || segment === '..');

/** Every served page, as `slug` arrays for generateStaticParams. */
export async function listSlugs() {
  const files = await readdir(SNAPSHOT_ROOT, { recursive: true });
  return files
    .map((file) => file.split(sep))
    .filter((parts) => parts.at(-1) === 'index.html' && !RETIRED_PAGES.has(parts[0]))
    .map((parts) => ({ slug: parts.slice(0, -1) }));
}

export const readPage = (slug) => readFile(join(SNAPSHOT_ROOT, ...slug, 'index.html'), 'utf8');
