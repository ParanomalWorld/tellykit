import type { APIRoute } from 'astro';
import { TOOLS, CATS, inCat, type Cat } from '../data/tools';
// A plain-text map of the site for AI assistants and answer engines (llmstxt.org convention).
export const GET: APIRoute = ({ site }) => {
  const base = site!.toString().replace(/\/$/, '');
  let out = `# ZutPat\n\n> Free browser-based tools for Indian paperwork: exact-size exam form photos and signatures, PDF compression to a KB limit, GST invoices, UPI QR codes, calculators, and transcripts, summaries and notes from videos and recordings. Every tool runs on the user's device. Files are never uploaded.\n\n- [Exam photo & signature size chart](${base}/exam-photo-size/): pixel and KB requirements for SSC, IBPS, SBI, UPSC, NEET, RRB, PAN and MPSC\n- [All tools](${base}/tools/)\n`;
  for (const c of Object.keys(CATS) as Cat[]) {
    out += `\n## ${CATS[c].name}\n\n` + inCat(c).map((t) => `- [${t.name}](${base}/tools/${t.slug}/): ${t.desc}`).join('\n') + '\n';
  }
  return new Response(out, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
