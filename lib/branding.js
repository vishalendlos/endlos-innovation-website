// Endlos branding applied on top of the captured HTML.

// Framer "Group" SVG used as the header logo on every page.
const LOGO_SVG_CLASS = 'framer-e8avxo';

// Header logo images used across the captured pages.
const LOGO_IMAGES = [
  'ydeLzuN0QAl34lNhqya5beBm34',
  'shYwH5XVmrlQZZsr9W7916bEY',
  'qKutyi6f1gvM7L0MzgkbRM6jk',
  'QLlNRPeqw6LdKQUtnS5jrzkycM',
  'qeGEgkUJQ1faLefvVt7rrWdbuR4',
];

const LOGO_SELECTOR = [...LOGO_IMAGES.map((name) => `img[src*="${name}"]`), `.${LOGO_SVG_CLASS}`].join(',');

// Sends any logo click to the homepage, even before Framer has hydrated.
const LOGO_SCRIPT = `<script>addEventListener('click', function (event) {
  var selector = '${LOGO_SELECTOR}';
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

const STYLE = `<style>.${LOGO_SVG_CLASS}[data-framer-component-type="SVG"]{background-image:url('/endlos-logo.png') !important;background-size:contain !important;background-position:left center !important;background-repeat:no-repeat !important}a[href*="recykal.market"],a[href^="/marketplace"],a[href^="/recykal-market"],a[href^="/recykal-8-"]{display:none!important}</style>`;

const BRANDING_SCRIPT = '<script src="/endlos-branding.js" defer></script>';

/** The captured pages link home as href="./", which only works from the homepage. */
const fixHomeLinks = (html) => html.replaceAll('href="./"', 'href="/"');

export function applyBranding(html) {
  return fixHomeLinks(html).replace('</head>', () => `${LOGO_SCRIPT}${STYLE}${BRANDING_SCRIPT}</head>`);
}
