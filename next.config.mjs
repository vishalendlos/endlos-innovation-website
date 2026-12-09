import { readFileSync } from 'node:fs';

const capturedRedirects = JSON.parse(
  readFileSync(new URL('./redirects.json', import.meta.url), 'utf8')
);

/** @type {import('next').NextConfig} */
const config = {
  outputFileTracingIncludes: {
    '/*': ['./snapshot/**/*.html', './cms/**/*'],
  },
  // Local copies made by scripts/localize.mjs.
  async rewrites() {
    return [
      { source: '/i/:path*', destination: '/offline/framerusercontent.com/images/:path*' },
      { source: '/hero-icons/:name([A-Za-z0-9]+).js@:version', destination: '/offline/hero-icons/:name.js' },
      { source: '/phosphor/:name([A-Za-z0-9]+).js@:version', destination: '/offline/icons/:name.js' },
    ];
  },
  async redirects() {
    return Object.entries(capturedRedirects).map(([source, destination]) => ({
      source,
      destination,
      statusCode: 301,
    }));
  },
};

export default config;
