import type { APIRoute } from 'astro';
import { TOOLS, CATS } from '../data/tools';
import { HI } from '../data/hi';
import { MR } from '../data/mr';
import { worldPaths } from '../data/world';
export const GET: APIRoute = ({ site }) => {
  const base = site!.toString().replace(/\/$/, '');
  const urls = ['/', '/tools/', '/exam-photo-size/', '/mht-cet/', '/photo-upload-error/', '/cyber-cafe/', '/privacy/', '/about/', ...Object.keys(CATS).map((c) => `/category/${c}/`), ...TOOLS.map((t) => `/tools/${t.slug}/`), ...Object.keys(HI).map((s) => `/hi/${s}/`), ...Object.keys(MR).map((s) => `/mr/${s}/`), ...worldPaths().map((p) => `/${p.lang}/${p.slug}/`)];
  const today = new Date().toISOString().slice(0, 10);
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${base}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
};
