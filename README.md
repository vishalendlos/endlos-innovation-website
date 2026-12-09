# Recykal on Next.js

This Next.js App Router project serves the supplied Recykal website snapshot. It includes the 104 captured site routes, the searchable page directory at `/all-pages`, the captured redirects, and the bundled Framer scripts.

## Run locally

Requires Node.js 20.9 or later.

```sh
npm ci
npm run dev
```

Open <http://localhost:3000/> for the homepage or <http://localhost:3000/all-pages> for the page directory.

To build and run in production:

```sh
npm run build
npm start
```

## Project layout

- `app/[[...slug]]/route.js` serves and prerenders the captured HTML at its original URLs.
- `snapshot/` contains the page HTML and embedded CSS. For example, edit `snapshot/index.html` for the homepage.
- `public/_framer/` contains the compiled Framer scripts used by the pages.
- `redirects.json` contains the redirect map loaded by `next.config.mjs`.

## Offline use

`node scripts/localize.mjs` has been run: images, fonts, videos, icons and CMS data are local (`public/offline/`, `cms/`), and `recykal.com` links point at this server. Canonical and `og:url` tags still name the real domain.

`node scripts/mirror-embeds.mjs` has also been run: the apps shown in iframes (including the homepage) are copied to `public/offline/embeds/`.

Still online only: HubSpot forms, the homepage game leaderboard, YouTube and other external links, and `recykal.market` (redirects in `redirects.json`).

The original Framer component source and backend were unavailable in the export. Form submissions were not verified.
