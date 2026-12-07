import { icon } from './icons';

type Entry = { s: string; n: string; h: string; c: string; k: string; p: number; i: string };

export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

export function rank(items: Entry[], q: string): Entry[] {
  const toks = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!toks.length) return [];
  const scored: [number, Entry][] = [];
  for (const it of items) {
    const name = it.n.toLowerCase();
    const hay = `${name} ${it.h} ${it.k} ${it.s.replace(/-/g, ' ')} ${it.c}`.toLowerCase();
    let score = it.p, ok = true;
    for (const t of toks) {
      if (!hay.includes(t)) { ok = false; break; }
      score += name.startsWith(t) ? 6 : new RegExp(`\\b${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(name) ? 4 : name.includes(t) ? 3 : 1;
    }
    if (ok) scored.push([score, it]);
  }
  return scored.sort((a, b) => b[0] - a[0]).slice(0, 12).map((x) => x[1]);
}

export function initSearch() {
  const modal = document.getElementById('cmd');
  const input = document.getElementById('cmd-q') as HTMLInputElement | null;
  const list = document.getElementById('cmd-list');
  const raw = document.getElementById('kk-index')?.textContent;
  const cats = JSON.parse(document.getElementById('kk-cats')?.textContent || '{}');
  if (!modal || !input || !list || !raw) return;
  const items: Entry[] = JSON.parse(raw);
  let res: Entry[] = [];
  let sel = 0;
  let lastFocus: HTMLElement | null = null;

  const row = (r: Entry, i: number) => `<a class="cmd-item${i === sel ? ' sel' : ''}" href="/tools/${r.s}/" role="option" data-i="${i}">
    <span class="tile sm" style="--c:${cats[r.c]?.c || '#888'}">${icon(r.i, 17)}</span>
    <span class="tx"><b>${esc(r.n)}</b><small>${esc(cats[r.c]?.n || '')} · ${esc(r.h)}</small></span>
    <span class="go">${icon('arrow', 16)}</span></a>`;

  const render = () => {
    const q = input.value.trim();
    if (!q) {
      res = items.filter((x) => x.p).slice(0, 8);
      list.innerHTML = `<div class="grp">Popular</div>${res.map(row).join('')}`;
    } else {
      res = rank(items, q);
      list.innerHTML = res.length ? res.map(row).join('') : `<div class="cmd-empty">No tool matches “${esc(q)}”.<br>Try “photo”, “pdf”, “gst” or an exam name.</div>`;
    }
    list.querySelector('.sel')?.scrollIntoView({ block: 'nearest' });
  };
  const open = () => {
    lastFocus = document.activeElement as HTMLElement;
    modal.hidden = false; document.body.classList.remove('nav-open');
    input.value = ''; sel = 0; render();
    requestAnimationFrame(() => input.focus());
  };
  const close = () => { modal.hidden = true; lastFocus?.focus?.(); };

  document.querySelectorAll('[data-open-search]').forEach((b) => b.addEventListener('click', open));
  modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
  list.addEventListener('mousemove', (e) => {
    const a = (e.target as HTMLElement).closest('.cmd-item') as HTMLElement | null;
    if (a && +a.dataset.i! !== sel) { sel = +a.dataset.i!; list.querySelectorAll('.cmd-item').forEach((x, i) => x.classList.toggle('sel', i === sel)); }
  });
  input.addEventListener('input', () => { sel = 0; render(); });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { sel = Math.min(sel + 1, res.length - 1); render(); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { sel = Math.max(sel - 1, 0); render(); e.preventDefault(); }
    else if (e.key === 'Enter' && res[sel]) { location.href = `/tools/${res[sel].s}/`; }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) { close(); return; }
    const tag = (e.target as HTMLElement)?.tagName;
    const typing = /INPUT|TEXTAREA|SELECT/.test(tag) || (e.target as HTMLElement)?.isContentEditable;
    if ((e.key === '/' && !typing) || (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey))) { e.preventDefault(); modal.hidden ? open() : close(); }
  });
}
