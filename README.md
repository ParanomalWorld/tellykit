# ZutPat

Free, private tools for everyday paperwork: exam form photo/signature resizers, compressing images and PDFs to an exact KB, merging and splitting PDFs, GST invoices, UPI QR codes and calculators.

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
src/data/jobs.ts           the short job list on the home page, and what to offer for an opened file
src/data/ui.ts             words of the shared page frame, per language
src/components/ToolPage.astro  the frame of every tool page, in every language
src/components/tools/*     tool UIs (ImageTool powers all photo/KB tools)
src/lib/image.ts           decode → frame (zoom/pan) → encode to KB range (binary search + JPEG padding)
src/lib/heic.ts            iPhone HEIC photos → libheif (LGPL-3.0) in a worker, downloaded only when needed
src/lib/pdf.ts             pdf-lib (edit) + pdf.js (render), lazy-loaded
public/sw.js               offline support (PWA)
```

### One visitor, one job

A page shows the one thing its visitor came for. Before adding to the home page, the header or `ToolPage.astro`, keep to these:

- The home page has five tabs with equal weight: PDF, Photo, Passport, Video and Everyday. One is open at a time, and its file or link goes straight to the chosen tool. Edit the choices in `src/data/jobs.ts`, worded as what the person wants done, and keep each tab short. Entries marked `only: 'in'` show in India and `only: 'world'` elsewhere, from the device's time zone.
- A tool page shows its tool. Help, questions and related tools stay closed until opened, and offers after a download go under the result, never over it.
- New tools are found through search and the All tools page, not through a new home page section or tab.

### Languages

- `src/data/world-tools.ts` and `src/data/world.ts` hold the Spanish, Portuguese and Indonesian pages, `hi.ts` and `mr.ts` the Hindi and Marathi ones. Adding an entry makes the page, its hreflang links, its sitemap URL and its line on `/es/`, `/pt/` and so on.
- `src/data/words.ts` holds the words inside the photo and PDF tools. The key is the English text. In a component use `T('Download')`, in a script `say('Download')`. A missing word shows in English.
- `isGlobal` in `src/data/langs.ts` decides whether an English page is marked for everyone (`en`) or for India (`en-IN`).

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

- One box on the home page that takes plain words, a file or a YouTube link; `/` or ⌘K opens the same search on every other page
- Open a photo, PDF, audio or video file on the home page, pick what to do, and it opens there directly (IndexedDB hand-off, any size)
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

## Video and transcript tools

Nine tools in `src/data/video.ts` share one workspace, `src/components/tools/Transcript.astro`.

- YouTube tools: the visitor opens the video from its link, copies YouTube's own transcript and pastes it. ZutPat does not fetch transcripts itself: YouTube's terms do not allow automated access, and it blocks requests from hosting servers.
- `src/lib/yt-button.js` is the "ZutPat script" bookmark. When the visitor clicks it on a YouTube video, it opens YouTube's own transcript panel, reads it from the page and passes it to ZutPat in the part of the address after `#`, which is never sent to a server. It depends on YouTube's page layout, so check it if visitors report it stopped working.
- `src/lib/transcript.ts` reads pasted transcripts, SRT and VTT, and makes the summary by picking the speaker's most representative sentences. No AI service is used.
- Chrome's built-in Summarizer and Translator are offered only when the browser has them.
- Audio and video to text runs Whisper in a web worker (`src/lib/whisper.worker.ts`). The runtime comes from this site and the model from Hugging Face on first use. `public/_headers` isolates those pages so the browser can use several CPU threads.
- Keep every built file under 25 MiB, Cloudflare's limit. `astro.config.mjs` swaps in the smaller CPU runtime for this reason.

## Roadmap ideas

- More exam presets (CTET, Police Bharti, TET, state PSCs, university forms)
- Hindi and Marathi page versions (`/hi/…`, `/mr/…`)
- Unicode ↔ Kruti Dev converter, photo + date/name stamp, passport photo print sheet (4×6)
- Batch image compress, PDF unlock and rotate
- Ads/sponsors after traffic; a "pro" tier for cyber cafés/CSC centres
