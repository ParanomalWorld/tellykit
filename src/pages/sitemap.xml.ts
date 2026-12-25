import type { APIRoute } from 'astro';
import { TOOLS, CATS } from '../data/tools';
import { HI } from '../data/hi';
import { MR } from '../data/mr';
import { worldPaths } from '../data/world';
import { LANG_NAMES } from '../data/langs';
export const GET: APIRoute = ({ site }) => {
  const base = site!.toString().replace(/\/$/, '');
  const urls = ['/', '/tools/', '/exam-photo-size/', '/mht-cet/', '/photo-upload-error/', '/cyber-cafe/', '/privacy/', '/about/', ...Object.keys(LANG_NAMES).map((l) => `/${l}/`), ...Object.keys(CATS).map((c) => `/category/${c}/`), ...TOOLS.map((t) => `/tools/${t.slug}/`), ...Object.keys(HI).map((s) => `/hi/${s}/`), ...Object.keys(MR).map((s) => `/mr/${s}/`), ...worldPaths().map((p) => `/${p.lang}/${p.slug}/`)];
  // No <lastmod>: every build would give all pages the same date, and search engines ignore dates that are not true.
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${base}${u}</loc></url>`).join('\n')}\n</urlset>`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
};
