import type { APIRoute } from 'astro';
import { TOOLS, CATS } from '../data/tools';
export const GET: APIRoute = ({ site }) => {
  const base = site!.toString().replace(/\/$/, '');
  const urls = ['/', '/tools/', '/exam-photo-size/', '/privacy/', '/about/', ...Object.keys(CATS).map((c) => `/category/${c}/`), ...TOOLS.map((t) => `/tools/${t.slug}/`)];
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${base}${u}</loc></url>`).join('\n')}\n</urlset>`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
};
