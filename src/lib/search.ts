import { icon } from './icons';
import { say, toolHref } from './say';

export type Entry = { s: string; n: string; h: string; c: string; k: string; p: number; i: string };

export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

// People type what they want done ("make my pdf smaller"), not the name of a tool.
// Filler words are dropped, and words that mean the same job are treated as one.
const FILLER = new Set('a an the my me i to of for in on into with from and or is it this that how do can want need make making get please free online tool app file files under below less than size'.split(' '));
const SAME: string[][] = [
  ['compress', 'smaller', 'small', 'reduce', 'shrink', 'decrease', 'lower', 'comprimir', 'reducir', 'reduzir', 'kompres', 'perkecil', 'छोटा', 'कम', 'लहान', 'कमी'],
  ['increase', 'bigger', 'larger', 'enlarge', 'बड़ा', 'मोठा'],
  ['merge', 'join', 'combine', 'unir', 'juntar', 'combinar', 'gabung', 'gabungkan', 'जोड़ें', 'जोड़ना', 'जोडा'],
  ['split', 'extract', 'separate', 'remove', 'dividir', 'separar', 'pisah'],
  ['image', 'photo', 'picture', 'pic', 'foto', 'imagen', 'imagem', 'gambar', 'फोटो'],
  ['resize', 'resizer', 'dimensions', 'pixel', 'pixels', 'crop', 'redimensionar'],
  ['convert', 'converter', 'change', 'convertir', 'ubah'],
  ['signature', 'sign', 'firma', 'assinatura', 'tanda', 'साइन', 'सही'],
  ['invoice', 'bill', 'factura', 'fatura', 'faktur', 'बिल'],
  ['transcript', 'text', 'transcribe', 'captions', 'subtitles', 'transcripción', 'transcrição', 'transkrip'],
  ['audio', 'voice', 'speech', 'recording', 'sound'],
  ['summary', 'summarize', 'summarise', 'summarizer', 'resumen', 'resumir', 'resumo', 'ringkasan'],
  ['loan', 'emi', 'préstamo', 'empréstimo', 'pinjaman'],
];
const wordsFor = (t: string) => [t, ...SAME.filter((g) => g.includes(t)).flat().filter((w) => w !== t)];

export function rank(items: Entry[], q: string): Entry[] {
  const all = q.toLowerCase().trim().split(/[\s,?!]+/).filter(Boolean);
  const toks = all.filter((t) => !FILLER.has(t));
  if (!toks.length) return [];
  const scored = items.map((it) => {
    const name = it.n.toLowerCase();
    const hay = `${name} ${it.h} ${it.k} ${it.s.replace(/-/g, ' ')} ${it.c}`.toLowerCase();
    const start = (w: string, s: string) => s.startsWith(w) || s.includes(` ${w}`) || s.includes(`(${w}`);
    let score = it.p, hits = 0;
    for (const t of toks) {
      let best = 0;
      wordsFor(t).forEach((w, i) => {
        const own = i === 0;
        // A word standing in for another must match from the start of a word: "sign" is not "design".
        const v = name.startsWith(w) ? 7 : start(w, name) ? 5 : own && name.includes(w) ? 3 : start(w, hay) ? 2 : own && hay.includes(w) ? 1 : 0;
        best = Math.max(best, own ? v : v - 0.5);
      });
      if (best > 0) { hits++; score += best; }
    }
    return { it, score, hits };
  }).filter((x) => x.hits > 0);
  // Tools that match every word, or, when none does, the ones that match the most words.
  const most = Math.max(0, ...scored.map((x) => x.hits));
  if (most * 2 < toks.length) return [];
  const best = scored.filter((x) => x.hits === most).sort((a, b) => b.score - a.score).map((x) => x.it);
  // "Compress PDF to 100 KB, 200 KB, 300 KB..." only helps someone who typed a number.
  const plain = /\d/.test(q) ? best : best.filter((x) => !/\d (KB|MB)$/.test(x.n));
  return (plain.length ? plain : best).slice(0, 6);
}

/** The video link in what someone pasted, if there is one. */
export const youtubeLink = (q: string) => q.match(/https?:\/\/(?:[\w-]+\.)?(?:youtube\.com|youtu\.be)\/\S+/i)?.[0] ?? null;

type Row = { href: string; name: string; icon: string; color: string };

/** Turns a text input and a list into a tool finder. Used by the home page box and the search window. */
export function createFinder(input: HTMLInputElement, list: HTMLElement, onChange?: (searching: boolean) => void) {
  const items: Entry[] = JSON.parse(document.getElementById('kk-index')?.textContent || '[]');
  const cats = JSON.parse(document.getElementById('kk-cats')?.textContent || '{}');
  let rows: Row[] = [];
  let sel = 0;
  const paint = () => list.querySelectorAll('.find-row').forEach((x, i) => x.classList.toggle('sel', i === sel));
  const toRow = (r: Entry): Row => ({ href: toolHref(r.s), name: r.n, icon: r.i, color: cats[r.c]?.c || 'var(--ink)' });
  const show = (next: Row[], none = '') => {
    rows = next; sel = 0;
    list.innerHTML = rows.length
      ? rows.map((r) => `<a class="find-row" href="${esc(r.href)}" style="--c:${r.color}">${icon(r.icon, 24)}<span>${esc(r.name)}</span>${icon('chevron', 16, 'go')}</a>`).join('')
      : none;
    paint();
  };
  const update = () => {
    const q = input.value.trim();
    if (!q) { rows = []; list.innerHTML = ''; onChange?.(false); return; }
    const link = youtubeLink(q);
    if (link) show([{ href: `/tools/youtube-transcript-generator/?url=${encodeURIComponent(link)}`, name: 'Get the text of this video', icon: 'captions', color: 'var(--rose)' }]);
    else show(rank(items, q).map(toRow), `<p class="find-none">${say('Nothing matches “{q}”. Try a simpler word, such as photo or pdf, or <a href="/tools/">see all tools</a>.', { q: esc(q) })}</p>`);
    onChange?.(true);
  };
  input.addEventListener('input', update);
  input.addEventListener('keydown', (e) => {
    if (e.isComposing) return;
    if (e.key === 'ArrowDown') { sel = Math.min(sel + 1, rows.length - 1); paint(); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { sel = Math.max(sel - 1, 0); paint(); e.preventDefault(); }
    else if (e.key === 'Enter' && rows[sel]) { e.preventDefault(); location.href = rows[sel].href; }
  });
}

/** The search window that opens from the header, or with / and Ctrl K. */
export function initSearch() {
  const modal = document.getElementById('cmd');
  const input = document.getElementById('cmd-q') as HTMLInputElement | null;
  const list = document.getElementById('cmd-list');
  if (!modal || !input || !list) return;
  const home = document.getElementById('find-q') as HTMLInputElement | null;
  let lastFocus: HTMLElement | null = null;
  createFinder(input, list);
  const open = () => {
    if (home) { home.focus(); return; }
    lastFocus = document.activeElement as HTMLElement;
    modal.hidden = false; input.value = ''; list.innerHTML = '';
    requestAnimationFrame(() => input.focus());
  };
  const close = () => { modal.hidden = true; lastFocus?.focus?.(); };
  document.querySelectorAll('[data-open-search]').forEach((b) => b.addEventListener('click', open));
  modal.querySelector('[data-close-search]')?.addEventListener('click', close);
  modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) { close(); return; }
    if (e.key === 'Tab' && !modal.hidden) {
      const f = [...modal.querySelectorAll<HTMLElement>('input, button, a')];
      const edge = e.shiftKey ? f[0] : f[f.length - 1];
      if (document.activeElement === edge) { e.preventDefault(); (e.shiftKey ? f[f.length - 1] : f[0]).focus(); }
    }
    const el = e.target as HTMLElement;
    const typing = /INPUT|TEXTAREA|SELECT/.test(el?.tagName) || el?.isContentEditable;
    if ((e.key === '/' && !typing) || (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey))) { e.preventDefault(); modal.hidden ? open() : close(); }
  });
}
