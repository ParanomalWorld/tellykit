import { toast } from './toast';
import { allowHeic, looksHeic } from './heic';
import { say } from './say';
// Shared helpers used by every tool.

export function $(sel: string, root: ParentNode = document) {
  return root.querySelector(sel) as HTMLElement;
}
export function $in<T extends HTMLElement = HTMLInputElement>(sel: string, root: ParentNode = document) {
  return root.querySelector(sel) as T;
}

/** Wire a .drop element: click to pick, drag & drop, paste (Ctrl/⌘+V), sample file, and hand-off from the home page. */
export function dropzone(el: HTMLElement, onFiles: (files: File[]) => void) {
  const input = el.querySelector('input[type=file]') as HTMLInputElement;
  allowHeic(input);
  const accept = (input.accept || '').split(',').map((s) => s.trim()).filter(Boolean);
  const ok = (f: File) => !accept.length || accept.some((a) => a.endsWith('/*') ? f.type.startsWith(a.slice(0, -1)) || (a === 'image/*' && looksHeic(f)) : a.startsWith('.') ? f.name.toLowerCase().endsWith(a) : f.type === a);
  const take = (fs: File[]) => {
    const good = fs.filter(ok);
    if (!good.length) { toast(say('This tool needs {kind}.', { kind: el.dataset.kind || 'a different file type' }), 'err'); return; }
    onFiles(input.multiple ? good : [good[0]]);
  };
  el.addEventListener('click', (e) => { if (!(e.target as HTMLElement).closest('[data-sample]') && e.target !== input) input.click(); });
  el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
  input.addEventListener('change', () => { if (input.files?.length) take([...input.files]); input.value = ''; });
  el.addEventListener('dragover', (e) => { e.preventDefault(); el.classList.add('over'); });
  el.addEventListener('dragleave', () => el.classList.remove('over'));
  el.addEventListener('drop', (e) => {
    e.preventDefault(); el.classList.remove('over');
    const files = [...(e.dataTransfer?.files || [])];
    if (files.length) take(files);
  });
  window.addEventListener('paste', (e) => {
    const files = [...(e.clipboardData?.files || [])];
    if (files.length) take(files);
  });
  el.querySelector('[data-sample]')?.addEventListener('click', async (e) => {
    e.stopPropagation();
    take([await samplePhoto()]);
  });
  takeHandoff().then((fs) => {
    const good = fs.filter(ok);
    if (!good.length) return;
    onFiles(input.multiple ? good : [good[0]]);
    toast(good.length > 1 && input.multiple ? say('Opened {n} files', { n: good.length }) : say('Opened {name}', { name: good[0].name }), 'info');
  });
}

// ---- Hand-off: files chosen on the home page open directly inside the chosen tool (IndexedDB, any size) ----
function idb(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open('zutpat', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('handoff');
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
}
export async function handoff(...files: File[]): Promise<boolean> {
  try {
    const db = await idb();
    await new Promise<void>((res, rej) => { const tx = db.transaction('handoff', 'readwrite'); tx.objectStore('handoff').put({ files, ts: Date.now() }, 'f'); tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); });
    return true;
  } catch { return false; }
}
async function takeHandoff(): Promise<File[]> {
  try {
    const db = await idb();
    const o: any = await new Promise((res, rej) => {
      const tx = db.transaction('handoff', 'readwrite'); const st = tx.objectStore('handoff');
      const g = st.get('f'); g.onsuccess = () => { st.delete('f'); res(g.result); }; g.onerror = () => rej(g.error);
    });
    if (!o || Date.now() - o.ts > 120000) return [];
    return (o.files ?? []) as File[];
  } catch { return []; }
}

/** A generated passport-style sample photo so first-time visitors can try a tool instantly. */
export async function samplePhoto(): Promise<File> {
  const c = document.createElement('canvas'); c.width = 900; c.height = 1200;
  const x = c.getContext('2d')!;
  const g = x.createLinearGradient(0, 0, 0, 1200); g.addColorStop(0, '#e6f1fc'); g.addColorStop(1, '#c9ddf1');
  x.fillStyle = g; x.fillRect(0, 0, 900, 1200);
  x.fillStyle = '#2b3a55'; x.beginPath(); x.ellipse(450, 1200, 370, 330, 0, Math.PI, 0); x.fill();
  x.fillStyle = '#e2b089'; x.fillRect(395, 650, 110, 150);
  x.beginPath(); x.ellipse(450, 500, 170, 210, 0, 0, Math.PI * 2); x.fill();
  x.fillStyle = '#2a211c'; x.beginPath(); x.ellipse(450, 370, 185, 115, 0, Math.PI, 0); x.fill();
  x.beginPath(); x.arc(392, 505, 13, 0, 7); x.arc(508, 505, 13, 0, 7); x.fill();
  x.strokeStyle = '#a5523e'; x.lineWidth = 8; x.lineCap = 'round'; x.beginPath(); x.arc(450, 585, 48, 0.25, Math.PI - 0.25); x.stroke();
  const b: Blob = await new Promise((r) => c.toBlob((bb) => r(bb!), 'image/jpeg', 0.95));
  return new File([b], 'sample-photo.jpg', { type: 'image/jpeg' });
}

export function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  toast(say('Saved {name}', { name }));
  if (!supportNudge()) shareBar();
}

/** Offers sit under the finished result, never on top of it. */
const reveal = (el: HTMLElement) => { document.querySelector('.workspace')?.append(el); el.hidden = false; };

/** After a download: offer a WhatsApp share and, where it makes sense, the next tool. Once per page. */
let shared = false;
function shareBar() {
  if (shared) return;
  const el = document.getElementById('share');
  const nudge = document.getElementById('nudge');
  if (!el || (nudge && !nudge.hidden)) return;
  shared = true;
  const url = location.origin + location.pathname;
  const title = document.querySelector('h1')?.textContent?.trim() || 'ZutPat';
  (el.querySelector('[data-share-wa]') as HTMLAnchorElement).href = `https://wa.me/?text=${encodeURIComponent(say('{title} - free, no sign-up, and your files are not uploaded: {url}', { title, url }))}`;
  const m = location.pathname.match(/^\/tools\/(ssc|ibps|sbi|upsc|neet|rrb|pan-card|mpsc|mht-cet)-photo-resizer\/?$/);
  if (m) {
    const box = el.querySelector('[data-share-next]') as HTMLElement;
    const a = box.querySelector('a')!;
    a.href = `/tools/${m[1]}-signature-resizer/`; a.textContent = 'resize your signature too';
    box.hidden = false;
  }
  setTimeout(() => reveal(el), 900);
  el.querySelectorAll('[data-share-x],[data-share-wa]').forEach((b) => b.addEventListener('click', () => { el.hidden = true; }, { once: true }));
}

function supportNudge(): boolean {
  try {
    const n = +(localStorage.getItem('zp-dl') || 0) + 1;
    localStorage.setItem('zp-dl', String(n));
    const last = +(localStorage.getItem('zp-nudge') || 0);
    if (n < 2 || Date.now() - last < 14 * 864e5) return false;
    const el = document.getElementById('nudge');
    if (!el) return false;
    localStorage.setItem('zp-nudge', String(Date.now()));
    setTimeout(() => reveal(el), 1200);
    el.querySelectorAll('[data-nudge-x],[data-nudge-go]').forEach((b) => b.addEventListener('click', () => { el.hidden = true; }, { once: true }));
    return true;
  } catch { return false; }
}

export const kb = (bytes: number) => bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / 1048576).toFixed(2)} MB`;
export const inr = (n: number, d = 0) => isFinite(n) ? n.toLocaleString('en-IN', { maximumFractionDigits: d, minimumFractionDigits: d }) : '—';
export const baseName = (n: string) => n.replace(/\.[^.]+$/, '');

export function debounce<T extends (...a: any[]) => void>(fn: T, ms = 200) {
  let t: any;
  return (...a: Parameters<T>) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
}

/** Parse "1-3, 5, 8-" into 0-based page indexes within [0, total). */
export function parseRanges(spec: string, total: number): number[] {
  const out: number[] = [];
  for (const part of spec.split(',').map((s) => s.trim()).filter(Boolean)) {
    const m = part.match(/^(\d*)\s*-\s*(\d*)$/);
    if (m) {
      const a = m[1] ? +m[1] : 1, b = m[2] ? +m[2] : total;
      for (let i = Math.max(1, a); i <= Math.min(total, b); i++) out.push(i - 1);
    } else if (/^\d+$/.test(part)) {
      const n = +part; if (n >= 1 && n <= total) out.push(n - 1);
    } else throw new Error(say('Can\'t understand "{part}". Use format like 1-3, 5', { part }));
  }
  return out;
}

/** Indian-system amount in words, e.g. 125000.5 → "One Lakh Twenty Five Thousand Rupees and Fifty Paise Only". */
export function amountInWords(amount: number): string {
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const two = (n: number) => n < 20 ? ones[n] : `${tens[Math.floor(n / 10)]}${n % 10 ? ' ' + ones[n % 10] : ''}`;
  const three = (n: number) => {
    const h = Math.floor(n / 100), r = n % 100;
    return [h ? `${ones[h]} Hundred` : '', r ? two(r) : ''].filter(Boolean).join(' ');
  };
  const words = (n: number): string => {
    if (n === 0) return 'Zero';
    const parts: string[] = [];
    const crore = Math.floor(n / 1e7); n %= 1e7;
    const lakh = Math.floor(n / 1e5); n %= 1e5;
    const thou = Math.floor(n / 1e3); n %= 1e3;
    if (crore) parts.push(`${words(crore)} Crore`);
    if (lakh) parts.push(`${two(lakh)} Lakh`);
    if (thou) parts.push(`${two(thou)} Thousand`);
    if (n) parts.push(three(n));
    return parts.join(' ');
  };
  const rupees = Math.floor(Math.round(amount * 100) / 100);
  const paise = Math.round((amount - rupees) * 100);
  return `${words(rupees)} Rupees${paise ? ` and ${two(paise)} Paise` : ''} Only`;
}
