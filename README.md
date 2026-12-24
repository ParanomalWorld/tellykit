# ZutPat

Free, private tools for everyday Indian paperwork: exam form photo/signature resizers, compressing images and PDFs to an exact KB, merging and splitting PDFs, GST invoices, UPI QR codes and calculators.

**Everything runs in the browser.** No server, no upload, no signup. Hosting is just static files, so it costs ₹0 even at millions of users.

## Run locally

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # output in dist/
npm run preview
```

## Deploy (Cloudflare Pages, free)

1. Push this repo to GitHub.
2. In the Cloudflare dashboard, go to Workers & Pages → Create → Pages → Connect to Git and pick this repo.
3. Build command: `npm run build`. Output directory: `dist`.
4. Add your domain, then change `site` in `astro.config.mjs` and the Sitemap line in `public/robots.txt` to that domain.
5. Submit `https://yourdomain/sitemap.xml` in Google Search Console.

## How it is built

```
src/data/tools.ts          ← registry: every tool is one entry; pages, search, sitemap come from here
src/pages/tools/[slug].astro  one SEO page per tool (FAQ + HowTo + JSON-LD)
src/components/tools/*     tool UIs (ImageTool powers all photo/KB tools)
src/lib/image.ts           decode → frame (zoom/pan) → encode to KB range (binary search + JPEG padding)
src/lib/heic.ts            iPhone HEIC photos → libheif (LGPL-3.0) in a worker, downloaded only when needed
src/lib/pdf.ts             pdf-lib (edit) + pdf.js (render), lazy-loaded
public/sw.js               offline support (PWA)
```

### Add a new exam preset (2 minutes)

In `src/data/tools.ts`:

```ts
exam('ctet-photo-resizer', 'CTET', 'Photo', 240, 320, 10, 100, ['teacher']),
```

Run the build again, and the new page, search entry and sitemap URL appear automatically.

### Add a passport or visa photo

Add a `travel({ ... })` entry in `src/data/tools.ts`. Take every number from the government's own page, list that page in `sources`, and set `checked` to the day you read it. Leave out documents whose rules forbid the applicant from cropping the photo.

## Brand

The logo, colours and usage rules are in [`brand/BRAND.md`](brand/BRAND.md). The site uses `public/logo.svg` (horizontal) and `public/favicon.svg`. The full PNG kit was delivered separately as a zip.

## Features in this version

- Sidebar navigation, ⌘K / `/` command palette and an all-tools page with a filter
- Drop a photo or PDF on the home page, pick a tool, and the file opens there directly (IndexedDB hand-off, any size)
- "Try a sample photo" button so first-time visitors see a result instantly
- Toast notifications, saved and recent tools, light and dark theme
- Self-hosted Figtree font (preloaded) and hand-drawn SVG icons with no icon-font download
- Cloudflare `_headers`: immutable caching for hashed assets, plus security headers
- Service worker: pages are network-first, assets are cache-first, works offline

## Added in the ZutPat update

- "Continue with" chaining: send a result straight into the next tool (photo to PDF, PDF to compress, and more)
- New tools: Name & Date on Photo, Rotate PDF, Age Calculator (as on date), CGPA to Percentage
- `/exam-photo-size/`: an exam size chart generated from the tool registry, so it stays in sync
- `/llms.txt` for AI search engines, a light/dark theme toggle, and Paste from clipboard on the home page

## Roadmap ideas

- More exam presets (CTET, Police Bharti, TET, state PSCs, university forms)
- Hindi and Marathi page versions (`/hi/…`, `/mr/…`)
- Unicode ↔ Kruti Dev converter, photo + date/name stamp, passport photo print sheet (4×6)
- Batch image compress, PDF unlock and rotate
- Ads/sponsors after traffic; a "pro" tier for cyber cafés/CSC centres
