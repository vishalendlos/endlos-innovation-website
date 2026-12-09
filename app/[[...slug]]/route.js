import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const snapshotRoot = join(process.cwd(), 'snapshot');
const retiredMarketplacePages = new Set(['marketplace-dc', 'recykal-market-dummy', 'recykal-market']);

export const dynamic = 'force-static';

// Header logo images used across the captured pages.
const logoImages = [
  'ydeLzuN0QAl34lNhqya5beBm34',
  'shYwH5XVmrlQZZsr9W7916bEY',
  'qKutyi6f1gvM7L0MzgkbRM6jk',
  'QLlNRPeqw6LdKQUtnS5jrzkycM',
  'qeGEgkUJQ1faLefvVt7rrWdbuR4',
];

// Sends any logo click to the homepage. Some logos have no link, and the
// others only work after Framer's scripts have finished loading.
const logoScript = `<script>addEventListener('click', function (event) {
  var selector = '${logoImages.map((name) => `img[src*="${name}"]`).join(',')}';
  var node = event.target;
  for (var depth = 0; node && node.querySelector && depth < 4; depth++, node = node.parentElement) {
    if (node.getBoundingClientRect().width > 300) return;
    if (node.matches(selector) || node.querySelector(selector)) {
      event.preventDefault();
      event.stopPropagation();
      if (event.ctrlKey || event.metaKey) open('/', '_blank');
      else location.assign('/');
      return;
    }
  }
}, true)</script>`;

export async function generateStaticParams() {
  const files = await readdir(snapshotRoot, { recursive: true });
  return files
    .filter((file) => file.split(/[\\/]/).at(-1) === 'index.html' && !retiredMarketplacePages.has(file.split(/[\\/]/)[0]))
    .map((file) => ({ slug: file.split(/[\\/]/).slice(0, -1) }));
}

export async function GET(_request, { params }) {
  const { slug = [] } = await params;
  if (retiredMarketplacePages.has(slug[0])) return new Response('Page not found', { status: 404 });
  const unsafe = slug.some((segment) =>
    /[\\/\0]/.test(segment) || segment === '.' || segment === '..'
  );

  if (unsafe) {
    return new Response('Page not found', { status: 404 });
  }

  try {
    const html = await readFile(join(snapshotRoot, ...slug, 'index.html'), 'utf8');
    return new Response(html.replace('</head>', () => `${logoScript}<style>.framer-e8avxo[data-framer-component-type="SVG"]{background-image:url('/endlos-logo.png') !important;background-size:contain !important;background-position:left center !important;background-repeat:no-repeat !important}a[href*="recykal.market"],a[href^="/marketplace"],a[href^="/recykal-market"],a[href^="/recykal-8-"]{display:none!important}</style><script src="/endlos-branding.js" defer></script></head>`), {
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    });
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') {
      return new Response('Page not found', { status: 404 });
    }
    throw error;
  }
}
