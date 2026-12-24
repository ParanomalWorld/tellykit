import { $, $in, dropzone, download, baseName, debounce } from './common';
import { esc } from './search';
import { toast } from './toast';
import { SAMPLE } from '../data/transcript-sample';
import {
  videoId, parseTranscript, hasTimes, clock, toText, toSrt, toVtt, toCsv, toUnits, toParagraphs, wordCount, summarise, questions, chunk,
  type Question, type Seg, type Summary, type Unit,
} from './transcript';
import { mindMap, toPng } from './mindmap';
import ytButton from './yt-button.js?raw';
import type { TxText } from '../data/transcript-i18n';
import type { Job, Msg } from './whisper.worker';

const root = document.getElementById('tx')!;
const q = (s: string) => $(s, root);
const L: TxText = JSON.parse(root.dataset.text!);
const { source, tab: firstTab } = root.dataset as { source: string; tab: string };

let segs: Seg[] = [], translated: Seg[] = [];
let sum: Summary = { points: [], topics: [], sections: [] };
let map: Summary = sum, quiz: Question[] = [], score = { done: 0, right: 0 };
let vid: string | null = null, name = '';
let seek: ((t: number) => void) | null = null;
let run = 0; // goes up with each new transcript, so late AI answers for an old one are dropped

const show = (el: HTMLElement, on: boolean) => el.classList.toggle('hidden', !on);
const fail = (m: string) => { const el = q('#msg'); el.textContent = m; show(el, !!m); };
const heading = () => name || L.transcript;
const fileName = (ext: string) => `${(name || 'transcript').replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 70) || 'transcript'}.${ext}`;

// ---------- YouTube player: plays beside the transcript and jumps to a line ----------
let frame: HTMLIFrameElement | null = null;
const tell = (o: object) => frame?.contentWindow?.postMessage(JSON.stringify({ id: 1, channel: 'widget', ...o }), 'https://www.youtube-nocookie.com');

function loadVideo(id: string) {
  vid = id; name = '';
  const f = document.createElement('iframe');
  f.src = `https://www.youtube-nocookie.com/embed/${id}?enablejsapi=1&playsinline=1&rel=0&origin=${encodeURIComponent(location.origin)}`;
  f.title = 'YouTube video'; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
  f.referrerPolicy = 'strict-origin-when-cross-origin';
  f.addEventListener('load', () => tell({ event: 'listening' }));
  frame = f;
  q('#guide').before(f);
  ($in<HTMLAnchorElement>('#yt-open', root)).href = `https://www.youtube.com/watch?v=${id}&app=desktop`; // phones: the mobile page has no transcript
  show(q('#guide'), true); askPaste(!hasButton);
  seek = (t) => { tell({ event: 'command', func: 'seekTo', args: [t, true] }); tell({ event: 'command', func: 'playVideo', args: [] }); };
}
window.addEventListener('message', (e) => {
  if (!frame || e.source !== frame.contentWindow || typeof e.data !== 'string') return;
  try {
    const t = JSON.parse(e.data)?.info?.videoData?.title;
    if (typeof t === 'string' && t && t !== name) { name = t; q('#ttl').textContent = heading(); if (segs.length) drawMap(); }
  } catch { /* not a player message */ }
});

/** YouTube pages start with the link alone. The steps, paste box and button card follow once there is a video. */
let hasButton = false;
function askPaste(on: boolean) {
  if (source !== 'youtube') return;
  show(q('#paste-box'), on); show(q('#alt'), !on); show(q('#btn-card'), on && !!vid && !hasButton);
}

function openLink(text: string): boolean {
  const id = videoId(text);
  if (!id) return false;
  $in('#link', root).value = `https://youtu.be/${id}`;
  if (id !== vid) { frame?.remove(); loadVideo(id); }
  fail('');
  return true;
}

// ---------- Results ----------
const TIMED = ['srt', 'vtt', 'tr-srt'];

function present(next: Seg[]) {
  segs = next; translated = []; run++;
  const timed = hasTimes(segs), n = wordCount(segs);
  show(q('#in'), false); show(q('#out'), true);
  q('#ttl').textContent = heading();
  q('#meta').textContent = `${L.meta.replace('{n}', n.toLocaleString()).replace('{m}', String(Math.max(1, Math.round(n / 220))))}${timed ? ` (${clock(segs[segs.length - 1].end)})` : ''}`;
  if (frame) { q('#player').append(frame); show(q('#player'), true); }
  const times = $in('#times', root);
  times.checked = timed && root.dataset.times !== '0'; show(q('#times-l'), timed);
  root.querySelectorAll<HTMLButtonElement>('[data-dl]').forEach((b) => { if (TIMED.includes(b.dataset.dl!)) { b.disabled = !timed; b.title = timed ? '' : 'Subtitles need a transcript with times'; } });
  $in('#find', root).value = '';
  q('#ai-out').textContent = ''; q('#tr-out').textContent = ''; show(q('#tr-out'), false); show(q('#tr-dl'), false);
  drawLines(); drawSummary(); drawDoc(); drawQuiz(); offerAi();
  map = summarise(segs, 'medium', 45); drawMap();
  show(q('[role=tablist]'), false); show(q('#more'), true); ($in<HTMLDetailsElement>('#more', root)).open = false;
  openTab(firstTab);
  root.scrollIntoView({ block: 'start' });
}

const stamp = (t: number) => (t < 0 ? '' : `<button type="button" class="tx-t" data-seek="${t}">${clock(t)}</button>`);

function drawLines() {
  const showT = $in('#times', root).checked, find = $in('#find', root).value.trim().toLowerCase();
  const rows: Unit[] = $in('#paras', root).checked ? toParagraphs(segs) : segs;
  const hit = (s: string) => {
    if (!find) return esc(s);
    let out = '', at = 0;
    const low = s.toLowerCase();
    for (let i = low.indexOf(find); i >= 0; i = low.indexOf(find, at)) { out += `${esc(s.slice(at, i))}<mark>${esc(s.slice(i, i + find.length))}</mark>`; at = i + find.length; }
    return out + esc(s.slice(at));
  };
  const list = rows.filter((r) => !find || r.s.toLowerCase().includes(find));
  q('#lines').innerHTML = list.length ? list.map((r) => `<p>${showT ? stamp(r.t) : ''}<span>${hit(r.s)}</span></p>`).join('') : '<p class="muted">That word is not in this transcript.</p>';
}

function drawSummary() {
  sum = summarise(segs, $in<HTMLSelectElement>('#size', root).value as 'short');
  const point = (u: Unit) => `<li>${stamp(u.t)}<span>${esc(u.s)}</span></li>`;
  q('#sum').innerHTML = !sum.points.length ? '<p class="muted">This transcript is too short to summarise.</p>'
    : `<h3>${L.key}</h3><ul class="tx-points">${sum.points.map(point).join('')}</ul>`
      + (sum.topics.length ? `<h3>${L.topics}</h3><div class="tx-topics">${sum.topics.map((w) => `<button type="button" class="sz" data-word="${esc(w)}">${esc(w)}</button>`).join('')}</div>` : '')
      + (sum.sections.length ? `<h3>${L.parts}</h3>${sum.sections.map((s) => `<div class="tx-part"><h4>${stamp(s.t)}<span>${esc(s.title)}</span></h4><ul class="tx-points">${s.points.map(point).join('')}</ul></div>`).join('')}` : '');
}

const at = (t: number) => (t < 0 ? '' : vid ? ` ([${clock(t)}](https://youtu.be/${vid}?t=${Math.floor(t)}))` : ` (${clock(t)})`);
const sourceLine = () => (vid ? `\nVideo: https://youtu.be/${vid}\n` : '');
const summaryText = () => [
  `# ${heading()}`, sourceLine(), `## ${L.key}\n`, ...sum.points.map((u) => `- ${u.s}${at(u.t)}`),
  sum.topics.length ? `\n## ${L.topics}\n\n${sum.topics.join(', ')}` : '',
  sum.sections.length ? `\n## ${L.parts}` : '', ...sum.sections.map((s) => `\n### ${s.title}${at(s.t)}\n\n${s.points.map((u) => `- ${u.s}`).join('\n')}`),
].filter(Boolean).join('\n');

// ---------- Mind map and questions ----------
const picture = () => mindMap(heading(), map.sections);
function drawMap() {
  const ok = map.sections.length > 1;
  q('#map').innerHTML = ok ? picture().svg : `<p class="muted">${L.tooShort}</p>`;
  root.querySelectorAll<HTMLButtonElement>('#p-map .tx-tools button').forEach((b) => { b.disabled = !ok; });
}
const mapText = () => [`# ${heading()}`, sourceLine(), ...map.sections.map((s) => `- ${s.title}${at(s.t)}\n${s.points.map((u) => `  - ${u.s}${at(u.t)}`).join('\n')}`)].filter(Boolean).join('\n');

function drawQuiz() {
  quiz = questions(segs); score = { done: 0, right: 0 };
  q('#score').textContent = '';
  root.querySelectorAll<HTMLButtonElement>('#p-quiz .tx-tools button').forEach((b) => { b.disabled = !quiz.length; });
  q('#quiz').innerHTML = !quiz.length ? `<li class="muted">${L.tooShort}</li>` : quiz.map((x, i) => `<li><p>${esc(x.before)}<b class="tx-gap">_____</b>${esc(x.after)}</p>`
    + `<div class="tx-topics">${x.options.map((o, k) => `<button type="button" class="sz" data-q="${i}" data-o="${k}">${esc(o)}</button>`).join('')}</div><div class="tx-where hidden">${stamp(x.t)}</div></li>`).join('');
}
function answer(btn: HTMLElement) {
  const x = quiz[+btn.dataset.q!], card = btn.closest('li')!, picked = +btn.dataset.o!;
  card.querySelectorAll<HTMLButtonElement>('[data-q]').forEach((b, k) => { b.disabled = true; if (k === x.right) b.classList.add('ok'); else if (k === picked) b.classList.add('no'); });
  card.querySelector('.tx-gap')!.textContent = x.options[x.right];
  show(card.querySelector<HTMLElement>('.tx-where')!, x.t >= 0);
  score.done++; if (picked === x.right) score.right++;
  q('#score').textContent = L.score.replace('{n}', String(score.right)).replace('{m}', String(score.done));
}
const quizText = () => [heading(), '', ...quiz.map((x, i) => `${i + 1}. ${x.before}_____${x.after}\n${x.options.map((o, k) => `   ${'ABCD'[k]}. ${o}`).join('\n')}\n`),
  L.answers, ...quiz.map((x, i) => `${i + 1}. ${'ABCD'[x.right]}. ${x.options[x.right]}${x.t >= 0 ? ` (${clock(x.t)})` : ''}`)].join('\n');

function drawDoc() {
  const { points, sections } = summarise(segs, 'short');
  const paras = (text: string) => toParagraphs([{ t: -1, end: -1, s: text }]).map((p) => `<p>${esc(p.s)}</p>`).join('');
  q('#doc').innerHTML = `<h2>${esc(heading())}</h2>`
    + (sections.length && points.length ? `<h3>${L.inShort}</h3><ul>${points.map((u) => `<li>${esc(u.s)}</li>`).join('')}</ul>` : '')
    + (sections.length ? sections.map((s) => `<h3>${esc(s.title)}</h3>${paras(s.text)}`).join('') : paras(toUnits(segs).map((u) => u.s).join(' ')))
    + (vid ? `<p>Video: https://youtu.be/${vid}</p>` : '');
}
/** The notes are editable, so read them back from the page. */
const docText = () => [...q('#doc').children].map((el) => {
  const t = (el as HTMLElement).innerText.trim();
  return el.tagName === 'H2' ? `# ${t}` : el.tagName === 'H3' ? `## ${t}` : el.tagName === 'UL' ? [...el.children].map((li) => `- ${li.textContent!.trim()}`).join('\n') : t;
}).filter(Boolean).join('\n\n') || q('#doc').innerText;

/** Visitors see only the result they came for. The tabs appear once they ask for another one. */
function openTab(k: string) {
  if (k !== firstTab) { show(q('[role=tablist]'), true); show(q('#more'), false); }
  root.querySelectorAll<HTMLElement>('[role=tab]').forEach((b) => {
    const on = b.dataset.t === k;
    b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1;
    show(q(`#p-${b.dataset.t}`), on);
  });
}

// ---------- Copy, download and other clicks ----------
async function copy(text: string, done = L.copied) {
  try { await navigator.clipboard.writeText(text); toast(done); } catch { toast('Your browser blocked copying. Select the text and copy it.', 'err'); }
}
const lineText = () => ($in('#paras', root).checked
  ? toParagraphs(segs).map((p) => ($in('#times', root).checked && p.t >= 0 ? `[${clock(p.t)}] ${p.s}` : p.s)).join('\n\n')
  : toText(segs, $in('#times', root).checked));
const COPY: Record<string, () => string> = { transcript: lineText, summary: summaryText, article: docText, map: mapText, quiz: quizText, translation: () => toText(translated, false) };
const FILES: Record<string, () => [string, string, string]> = {
  txt: () => [lineText(), fileName('txt'), 'text/plain'],
  srt: () => [toSrt(segs), fileName('srt'), 'application/x-subrip'],
  vtt: () => [toVtt(segs), fileName('vtt'), 'text/vtt'],
  csv: () => [toCsv(segs), fileName('csv'), 'text/csv'],
  summary: () => [summaryText(), fileName('summary.txt'), 'text/plain'],
  article: () => [docText(), fileName('notes.txt'), 'text/plain'],
  'map-svg': () => [picture().svg, fileName('mind-map.svg'), 'image/svg+xml'],
  quiz: () => [quizText(), fileName('questions.txt'), 'text/plain'],
  'tr-txt': () => [toText(translated, false), fileName(`${lang()}.txt`), 'text/plain'],
  'tr-srt': () => [toSrt(translated), fileName(`${lang()}.srt`), 'application/x-subrip'],
};
const ASK: Record<string, () => string> = {
  summary: () => 'Summarise the transcript below. Start with a two-sentence overview, then the key points with their times, then any advice or steps the speaker gives. Use only what the transcript says.',
  quiz: () => 'Write 10 multiple choice questions from the transcript below, with four options each. List the answers at the end with the time in the video where each is explained.',
  cards: () => 'Make 15 flashcards from the transcript below, as a table with the columns Question and Answer. Keep each answer under 25 words.',
  article: () => 'Turn the transcript below into a clear blog post with a title, short headed sections and a closing paragraph. Keep to what the speaker says and do not add facts.',
  notes: () => 'Turn the transcript below into study notes: headings, short bullet points, definitions of new terms, and a list of things to revise.',
  translate: () => `Translate the transcript below into ${langName()}. Keep the times at the start of each line and make it sound natural.`,
};
const lang = () => $in<HTMLSelectElement>('#to', root).value;
// Offer the visitor's own language first.
for (const l of [root.dataset.lang!, ...navigator.languages.map((x) => x.split('-')[0])]) {
  const opt = [...$in<HTMLSelectElement>('#to', root).options].find((o) => o.value === l && l !== 'en');
  if (opt) { opt.selected = true; break; }
}
const langName = () => $in<HTMLSelectElement>('#to', root).selectedOptions[0].text;

root.addEventListener('click', (e) => {
  const el = (e.target as HTMLElement).closest<HTMLElement>('[data-t],[data-copy],[data-dl],[data-ask],[data-seek],[data-word],[data-q]');
  if (!el) return;
  const d = el.dataset;
  if (d.t) { openTab(d.t); if (el.closest('#more')) q('.tx-top').scrollIntoView({ block: 'start' }); }
  else if (d.copy) copy(COPY[d.copy]());
  else if (d.dl) { const [text, file, type] = FILES[d.dl](); download(new Blob([text], { type: `${type};charset=utf-8` }), file); }
  else if (d.ask) copy(`${ASK[d.ask]()}${d.ask === 'translate' ? '' : ' Answer in the language of the transcript.'}\n\nTitle: ${heading()}\n\nTranscript:\n${toText(segs, true)}`, L.copiedAi);
  else if (d.q) answer(el);
  else if (d.seek) seek?.(+d.seek);
  else if (d.word) { $in('#find', root).value = d.word; drawLines(); openTab('transcript'); }
});
q('[role=tablist]').addEventListener('keydown', (e) => {
  const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
  if (!step) return;
  const list = [...root.querySelectorAll<HTMLElement>('[role=tab]')];
  const next = list[(list.indexOf(document.activeElement as HTMLElement) + step + list.length) % list.length];
  openTab(next.dataset.t!); next.focus();
});
q('#times').addEventListener('change', drawLines);
q('#paras').addEventListener('change', drawLines);
q('#find').addEventListener('input', debounce(drawLines, 150));
q('#size').addEventListener('change', drawSummary);
q('#map-png').addEventListener('click', async () => {
  try { download(await toPng(picture()), fileName('mind-map.png')); } catch { toast('This browser could not make the picture. Use SVG instead.', 'err'); }
});
q('#print').addEventListener('click', () => { document.body.classList.add('tx-print'); window.print(); });
window.addEventListener('afterprint', () => document.body.classList.remove('tx-print'));
q('#reset').addEventListener('click', () => {
  run++; stop();
  frame?.remove(); frame = null; vid = null; name = ''; seek = null; segs = [];
  q('#player').textContent = ''; show(q('#player'), false);
  show(q('#out'), false); show(q('#in'), true); fail('');
  root.querySelectorAll<HTMLInputElement>('#raw, #link').forEach((i) => { i.value = ''; });
  const guide = root.querySelector<HTMLElement>('#guide'); if (guide) show(guide, false);
  askPaste(false);
});

// ---------- AI that is built into the browser (Chrome on computers, some phones for translation) ----------
const api = (n: string): any => (self as any)[n];
const guessLang = () => { const s = segs.slice(0, 80).map((g) => g.s).join(' '); return /[\u0900-\u097f]/.test(s) ? 'hi' : /[\u3040-\u30ff]/.test(s) ? 'ja' : /[\u0980-\u09ff]/.test(s) ? 'bn' : /[\u0b80-\u0bff]/.test(s) ? 'ta' : /[\u0600-\u06ff]/.test(s) ? 'ar' : ''; };
async function detect(): Promise<string> {
  try {
    const d = await api('LanguageDetector').create();
    const [best] = await d.detect(segs.slice(0, 80).map((g) => g.s).join(' '));
    if (best?.confidence > 0.5) return best.detectedLanguage;
  } catch { /* fall back to the script */ }
  return guessLang() || 'en';
}
const monitor = (el: HTMLElement) => (m: any) => m.addEventListener('downloadprogress', (e: any) => { el.textContent = `Getting the browser's AI ready: ${Math.round(e.loaded * 100)}%`; });

async function offerAi() {
  show(q('#ai'), false); show(q('#tr-go'), 'Translator' in self);
  q('#tr-msg').textContent = 'Translator' in self ? L.onDevice : L.noTranslator;
  if (!('Summarizer' in self) || guessLang() || !sum.points.length) return;
  const mine = run;
  try { if ((await api('Summarizer').availability()) !== 'unavailable' && mine === run) show(q('#ai'), true); } catch { /* keep it hidden */ }
}

q('#ai-go').addEventListener('click', async () => {
  const btn = $in<HTMLButtonElement>('#ai-go', root), out = q('#ai-out'), mine = run;
  btn.disabled = true; out.textContent = 'Starting...';
  let ai: any;
  try {
    ai = await api('Summarizer').create({ type: 'key-points', format: 'plain-text', length: 'medium', outputLanguage: 'en', monitor: monitor(out) });
    const parts = chunk(toUnits(segs).map((u) => u.s).join(' '), 9000), done: string[] = [];
    for (const [i, p] of parts.entries()) {
      if (mine !== run) return;
      out.textContent = `${done.join('\n')}\n\nReading part ${i + 1} of ${parts.length}...`.trim();
      done.push((await ai.summarize(p)).trim());
    }
    if (mine === run) out.textContent = done.join('\n');
  } catch (e: any) {
    if (mine === run) out.textContent = e?.name === 'NotAllowedError' ? 'Press the button once more to start.' : 'The browser AI could not finish this one. The summary above still works.';
  } finally { ai?.destroy?.(); btn.disabled = false; }
});

q('#tr-go').addEventListener('click', async () => {
  const btn = $in<HTMLButtonElement>('#tr-go', root), msg = q('#tr-msg'), mine = run, target = lang(), label = langName();
  btn.disabled = true; msg.textContent = 'Starting...';
  let tr: any;
  try {
    const from = (await detect()).split('-')[0];
    if (from === target) { msg.textContent = `This transcript is already in ${label}.`; return; }
    const pair = { sourceLanguage: from, targetLanguage: target };
    if ((await api('Translator').availability(pair)) === 'unavailable') { msg.textContent = `Your browser cannot translate this pair. Copy it for your AI app instead.`; return; }
    tr = await api('Translator').create({ ...pair, monitor: monitor(msg) });
    const units = toUnits(segs), out: Seg[] = [];
    show(q('#tr-out'), true); show(q('#tr-dl'), false); q('#tr-out').textContent = '';
    for (const [i, u] of units.entries()) {
      const s = await tr.translate(u.s);
      if (mine !== run) return;
      const next = units[i + 1]?.t ?? segs[segs.length - 1].end;
      out.push({ t: u.t, end: Math.max(next, u.t + 1), s });
      const p = document.createElement('p');
      p.innerHTML = `${stamp(u.t)}<span>${esc(s)}</span>`;
      q('#tr-out').append(p);
      msg.textContent = `Translating to ${label}: ${Math.round(((i + 1) / units.length) * 100)}%`;
    }
    translated = out; msg.textContent = `Translated to ${label}.`; show(q('#tr-dl'), true);
  } catch (e: any) {
    if (mine === run) msg.textContent = e?.name === 'NotAllowedError' ? 'Press Translate once more to start.' : 'The browser could not translate this. Copy it for your AI app instead.';
  } finally { tr?.destroy?.(); btn.disabled = false; }
});

// ---------- Getting a transcript in: pasted text or a subtitle file ----------
let worker: Worker | null = null;
function stop() { worker?.terminate(); worker = null; }

function read(text: string, quiet = false) {
  if (!text.trim()) return;
  if (source === 'youtube' && videoId(text) && text.trim().split(/\s+/).length < 4) { openLink(text); $in('#raw', root).value = ''; return; }
  const found = parseTranscript(text);
  if (wordCount(found) < 3) { if (!quiet) fail(L.badText); return; }
  fail(''); present(found);
}

const raw = root.querySelector<HTMLTextAreaElement>('#raw');
if (raw) {
  raw.addEventListener('paste', () => setTimeout(() => read(raw.value), 0));
  raw.addEventListener('change', () => read(raw.value, true));
  q('#paste').addEventListener('click', async () => {
    try { raw.value = await navigator.clipboard.readText(); } catch { raw.focus(); toast('Press and hold in the box, then choose Paste.', 'info'); return; }
    if (raw.value.trim()) read(raw.value); else fail('Nothing is copied yet.');
  });
  root.querySelectorAll('[data-sample]').forEach((b) => b.addEventListener('click', () => { if (!vid) name = 'Sample: how to start saving money'; read(SAMPLE); }));
  const file = $in('#file', root);
  const openFile = async (f?: File) => {
    if (!f) return;
    if (f.size > 10e6) { fail('That file is too big for a subtitle file.'); return; }
    if (!vid) name = baseName(f.name);
    read(await f.text());
  };
  q('#pick').addEventListener('click', () => file.click());
  file.addEventListener('change', () => { openFile(file.files?.[0]); file.value = ''; });
  raw.addEventListener('dragover', (e) => e.preventDefault());
  raw.addEventListener('drop', (e) => { const f = e.dataTransfer?.files?.[0]; if (f) { e.preventDefault(); openFile(f); } });
}

if (source === 'youtube') {
  q('#link-form').addEventListener('submit', (e) => { e.preventDefault(); if (!openLink($in('#link', root).value)) fail(L.badLink); });
  $in('#link', root).addEventListener('paste', () => setTimeout(() => openLink($in('#link', root).value), 0));

  // The ZutPat button: a bookmark that opens YouTube's transcript on the visitor's own video page and brings the text here.
  const code = `javascript:${encodeURIComponent(`${ytButton.trim()}(${JSON.stringify(location.origin)})`)}`;
  const bm = $in<HTMLAnchorElement>('#bm', root);
  bm.href = code;
  bm.addEventListener('click', (e) => { e.preventDefault(); toast(L.btnDrag, 'info'); });
  q('#bm-copy').addEventListener('click', () => copy(code));

  try { hasButton = !!localStorage.getItem('zp-yt-btn'); } catch { /* storage is off */ }
  const back = new URLSearchParams(location.hash.slice(1));
  const id = videoId(back.get('yt') ?? ''), text = back.get('t');
  if (id && text) {
    history.replaceState(null, '', location.pathname);
    hasButton = true;
    try { localStorage.setItem('zp-yt-btn', '1'); } catch { /* storage is off */ }
  }
  root.querySelectorAll<HTMLElement>('[data-manual]').forEach((el) => show(el, !hasButton));
  show(q('[data-button]'), hasButton);
  q('#have').addEventListener('click', () => { askPaste(true); raw!.focus(); });

  // Links from the home page (?url=) and from the phone's Share menu (?text=).
  const p = new URLSearchParams(location.search);
  const given = [id, p.get('url'), p.get('text'), p.get('v')].find((x) => x && videoId(x));
  if (given) openLink(given);
  if (id && text) read(text);
}

// ---------- Getting a transcript in: speech from an audio or video file ----------
if (source === 'audio' || source === 'video') {
  const go = $in<HTMLButtonElement>('#sp-go', root), bar = q('#prog .tx-bar i'), note = q('#prog-t');
  let file: File | null = null, heard: Seg[] = [];
  const busy = (on: boolean) => { show(q('#prog'), on); go.disabled = on || !file; };
  const finish = () => {
    stop(); busy(false);
    if (!heard.length) { fail('No speech was found in this file.'); return; }
    name = baseName(file!.name);
    const url = URL.createObjectURL(file!), el = document.createElement(file!.type.startsWith('video/') ? 'video' : 'audio');
    el.controls = true; el.src = url; (el as HTMLVideoElement).playsInline = true;
    q('#player').replaceChildren(el); show(q('#player'), true);
    seek = (t) => { el.currentTime = t; el.play().catch(() => {}); };
    present(heard);
  };

  // Tested: the two smaller models write Hindi speech in Urdu letters, so Devanagari languages get the big one.
  const spoken = $in<HTMLSelectElement>('#sp-lang', root), model = $in<HTMLSelectElement>('#sp-model', root);
  const fit = () => {
    const nagari = ['hindi', 'marathi'].includes(spoken.value);
    for (const o of model.options) o.disabled = nagari && o.value !== 'whisper-small';
    if (nagari) model.value = 'whisper-small';
    show(q('#sp-hint'), nagari);
  };
  spoken.addEventListener('change', fit); fit();

  dropzone(q('#drop'), (fs) => { file = fs[0]; go.disabled = !!worker; q('#drop .drop-t').textContent = file.name; fail(''); });
  q('#sp-stop').addEventListener('click', () => { run++; if (heard.length) finish(); else { stop(); busy(false); } });

  go.addEventListener('click', async () => {
    if (!file) return;
    const mine = ++run;
    heard = []; fail(''); busy(true); bar.style.width = '0'; note.textContent = 'Reading the sound...';
    let pcm: Float32Array;
    try {
      const ctx = new AudioContext({ sampleRate: 16000 });
      const buf = await ctx.decodeAudioData(await file.arrayBuffer());
      ctx.close();
      pcm = buf.getChannelData(0).slice();
      for (let c = 1; c < buf.numberOfChannels; c++) { const d = buf.getChannelData(c); for (let i = 0; i < pcm.length; i++) pcm[i] += d[i]; }
      if (buf.numberOfChannels > 1) for (let i = 0; i < pcm.length; i++) pcm[i] /= buf.numberOfChannels;
    } catch {
      if (mine === run) { busy(false); fail('This browser cannot read the sound in that file. Try MP3, M4A, WAV or MP4, or a shorter file.'); }
      return;
    }
    if (mine !== run) return;
    const long = pcm.length / 16000, began = { at: 0 };
    worker = new Worker(new URL('./whisper.worker.ts', import.meta.url), { type: 'module' });
    worker.onerror = () => { stop(); busy(false); fail('The speech reader could not start in this browser. Try the latest Chrome, Edge or Safari.'); };
    worker.onmessage = ({ data: m }: MessageEvent<Msg>) => {
      if (m.type === 'load') { bar.style.width = `${(m.done / m.total) * 100}%`; note.textContent = `Getting the speech reader: ${Math.round(m.done / 1e6)} of ${Math.round(m.total / 1e6)} MB. Only needed the first time.`; }
      else if (m.type === 'ready') { began.at = performance.now(); bar.style.width = '0'; note.textContent = `Listening to ${clock(long)} of sound...`; }
      else if (m.type === 'segs') {
        heard.push(...m.segs); bar.style.width = `${m.at * 100}%`;
        const left = ((performance.now() - began.at) / m.at) * (1 - m.at) / 1000;
        note.textContent = `${Math.round(m.at * 100)}% done${left > 5 ? `, about ${left > 90 ? `${Math.round(left / 60)} min` : `${Math.round(left)} sec`} left` : ''}. ${m.segs.at(-1)?.s ?? ''}`;
      } else if (m.type === 'done') finish();
      else { console.error(m.message); if (heard.length) { finish(); toast('It stopped early. This is the part that was finished.', 'err'); } else { stop(); busy(false); fail(navigator.onLine ? 'The speech reader could not finish. Try the Fast setting or a shorter file.' : 'You are offline. The speech reader needs the internet the first time.'); } }
    };
    const job: Job = { pcm, model: model.value, language: spoken.value, english: $in('#sp-en', root).checked };
    worker.postMessage(job, [pcm.buffer]);
  });
}
