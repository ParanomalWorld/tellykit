type Entry = { s: string; n: string; h: string; c: string; k: string };

export function rank(items: Entry[], q: string): Entry[] {
  const toks = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!toks.length) return [];
  const scored: [number, Entry][] = [];
  for (const it of items) {
    const name = it.n.toLowerCase();
    const hay = `${name} ${it.h} ${it.k} ${it.s.replace(/-/g, ' ')} ${it.c}`.toLowerCase();
    let score = 0, ok = true;
    for (const t of toks) {
      if (!hay.includes(t)) { ok = false; break; }
      score += name.startsWith(t) ? 5 : name.includes(t) ? 3 : 1;
    }
    if (ok) scored.push([score, it]);
  }
  return scored.sort((a, b) => b[0] - a[0]).slice(0, 10).map((x) => x[1]);
}

export function initSearch() {
  const input = document.getElementById('q') as HTMLInputElement | null;
  const box = document.getElementById('qres') as HTMLDivElement | null;
  const raw = document.getElementById('kk-index')?.textContent;
  if (!input || !box || !raw) return;
  const items: Entry[] = JSON.parse(raw);
  let sel = 0;
  let res: Entry[] = [];

  const render = () => {
    res = rank(items, input.value);
    if (!input.value.trim()) { box.classList.remove('open'); return; }
    box.innerHTML = res.length
      ? res.map((r, i) => `<a href="/tools/${r.s}/" class="${i === sel ? 'sel' : ''}">${esc(r.n)}<small>${esc(r.h)}</small></a>`).join('')
      : `<a href="#" onclick="return false"><small>No tool found. Try "photo", "pdf", "gst"…</small></a>`;
    box.classList.add('open');
  };
  input.addEventListener('input', () => { sel = 0; render(); });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { sel = Math.min(sel + 1, res.length - 1); render(); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { sel = Math.max(sel - 1, 0); render(); e.preventDefault(); }
    else if (e.key === 'Enter' && res[sel]) { location.href = `/tools/${res[sel].s}/`; }
    else if (e.key === 'Escape') { input.blur(); box.classList.remove('open'); }
  });
  input.addEventListener('blur', () => setTimeout(() => box.classList.remove('open'), 150));
  input.addEventListener('focus', render);
  document.addEventListener('keydown', (e) => {
    const tag = (e.target as HTMLElement)?.tagName;
    if ((e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(tag)) || (e.key === 'k' && (e.metaKey || e.ctrlKey))) {
      e.preventDefault(); input.focus();
    }
  });
}

export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
