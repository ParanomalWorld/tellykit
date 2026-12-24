// Transcript engine: read pasted transcripts and subtitle files, export them, and summarise them.
// Plain functions with no DOM access, so everything here runs on the visitor's device.

/** One caption line. `t` and `end` are seconds. `t` is -1 when the source had no times. */
export type Seg = { t: number; end: number; s: string };
/** A sentence-sized piece of the transcript, with the time it starts at. */
export type Unit = { t: number; s: string };
export type Section = { t: number; title: string; points: Unit[]; text: string };
export type Summary = { points: Unit[]; topics: string[]; sections: Section[] };

/** Video id from any YouTube link (watch, youtu.be, shorts, live, embed) or a bare id. */
export function videoId(input: string): string | null {
  const s = input.trim();
  if (/^[\w-]{11}$/.test(s)) return s;
  const link = s.match(/(?:^|[^\w.-])((?:https?:\/\/)?(?:[\w-]+\.)?(?:youtube\.com|youtu\.be|youtube-nocookie\.com)\/\S*)/i)?.[1];
  if (!link) return null;
  let u: URL;
  try { u = new URL(/^https?:/i.test(link) ? link : `https://${link}`); } catch { return null; }
  const id = /(^|\.)youtu\.be$/i.test(u.hostname) ? u.pathname.split('/')[1] : u.searchParams.get('v') ?? u.pathname.match(/^\/(?:shorts|live|embed|v)\/([^/]+)/)?.[1];
  return id && /^[\w-]{11}$/.test(id) ? id : null;
}

export const hasTimes = (segs: Seg[]) => segs.length > 0 && segs[0].t >= 0;

export function clock(sec: number, pad = false): string {
  const n = Math.max(0, Math.floor(sec)), h = Math.floor(n / 3600), m = Math.floor(n / 60) % 60, s = n % 60;
  const two = (x: number) => String(x).padStart(2, '0');
  return h || pad ? `${pad ? two(h) : h}:${two(m)}:${two(s)}` : `${m}:${two(s)}`;
}
const toSec = (s: string) => s.replace(',', '.').split(':').reduce((a, x) => a * 60 + parseFloat(x), 0);

// ---------- Reading ----------

// YouTube adds a spoken time for screen readers, and a copy glues it on: "0:088 secondsHello".
const UNITS = [
  'hours?|minutes?|seconds?', 'घंटे|घंटा|मिनट|सेकंड|सेकेंड', 'तास|मिनिटे|मिनिट|सेकंद', 'horas?|minutos?|segundos?', 'heures?|secondes?',
  'Stunden?|Minuten?|Sekunden?', 'ore|ora|minuti|minuto|secondi|secondo', 'jam|menit|detik', 'uur|minuten|seconden|seconde', 'час(?:а|ов)?|минут[аы]?|секунд[аы]?',
].join('|');
const SPOKEN = new RegExp(`^(?:\\s*(?:,|and|y|e|et|und|और|आणि)?\\s*\\d{1,2}\\s*(?:${UNITS}))+`, 'i');
const STAMP = /^[[(]?(\d{1,2}:\d{2}(?::\d{2})?)(?:[.,]\d{1,3})?[\])]?/;

const unescape = (s: string) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ');
const clean = (s: string) => unescape(s.replace(/<[^>]*>/g, '')).replace(/[\u200b\ufeff]/g, '').replace(/\s+/g, ' ').trim();

function closeEnds(segs: Seg[]): Seg[] {
  return segs.map((g, i) => ({ ...g, end: g.end > g.t ? g.end : i + 1 < segs.length && segs[i + 1].t > g.t ? segs[i + 1].t : g.t + 4 }));
}

function parseCues(text: string): Seg[] {
  const out: Seg[] = [];
  let shown: string[] = [];
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/((?:\d+:)?\d{1,2}:\d{2}[.,]\d{1,3})\s*-->\s*((?:\d+:)?\d{1,2}:\d{2}[.,]\d{1,3})/);
    if (!m) continue;
    const body: string[] = [];
    while (i + 1 < lines.length && lines[i + 1].trim() && !lines[i + 1].includes('-->')) body.push(lines[++i]);
    // A cue number directly above the next time line is not speech (files with no blank lines).
    if (lines[i + 1]?.includes('-->') && /^\d+$/.test(body.at(-1)?.trim() ?? '')) body.pop();
    const rows = body.map(clean).filter(Boolean);
    // Auto captions roll: each cue repeats the row above. Keep only what is new.
    const fresh = rows.filter((r) => !shown.includes(r));
    if (rows.length) shown = rows;
    if (fresh.length) out.push({ t: toSec(m[1]), end: toSec(m[2]), s: fresh.join(' ') });
  }
  return out;
}

function parseStamped(lines: string[]): Seg[] {
  const rows = lines.map((l) => {
    const m = l.match(STAMP);
    if (!m) return { t: -1, s: l, spoken: false };
    const rest = l.slice(m[0].length);
    const spoken = rest.match(SPOKEN);
    return { t: toSec(m[1]), s: spoken ? rest.slice(spoken[0].length) : rest.replace(/^\s*[-–:|]\s+/, ''), spoken: !!spoken };
  });
  // In YouTube's current layout every line carries its own text, so anything else on the page is noise.
  const glued = rows.filter((r) => r.spoken && r.s.trim()).length >= 3;
  const out: Seg[] = [];
  for (const r of rows) {
    if (r.t >= 0 && (!glued || r.spoken)) out.push({ t: r.t, end: 0, s: clean(r.s) });
    else if (r.t < 0 && !glued && out.length && !SPOKEN.test(r.s)) out[out.length - 1].s = clean(`${out[out.length - 1].s} ${r.s}`);
  }
  return out.filter((g) => g.s);
}

/** Read anything a person is likely to paste: a YouTube transcript, SRT, VTT, meeting notes with times, or plain text. */
export function parseTranscript(raw: string): Seg[] {
  const text = raw.replace(/^\ufeff/, '').replace(/\r\n?/g, '\n');
  if (/\d{2}[.,]\d{1,3}\s*-->/.test(text)) return closeEnds(parseCues(text));
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const stamped = lines.filter((l) => STAMP.test(l)).length;
  if (stamped >= 2 && stamped >= lines.length * 0.1) {
    const segs = parseStamped(lines);
    if (segs.length) return closeEnds(segs);
  }
  return lines.map((s) => ({ t: -1, end: -1, s: clean(s) })).filter((g) => g.s);
}

// ---------- Exports ----------

export const toText = (segs: Seg[], times: boolean) => segs.map((g) => (times && g.t >= 0 ? `[${clock(g.t)}] ${g.s}` : g.s)).join('\n');
const stampMs = (sec: number, sep: string) => {
  const ms = Math.round(sec * 1000);
  return `${clock(Math.floor(ms / 1000), true)}${sep}${String(ms % 1000).padStart(3, '0')}`;
};
export const toSrt = (segs: Seg[]) => segs.map((g, i) => `${i + 1}\n${stampMs(g.t, ',')} --> ${stampMs(g.end, ',')}\n${g.s}\n`).join('\n');
export const toVtt = (segs: Seg[]) => `WEBVTT\n\n${segs.map((g) => `${stampMs(g.t, '.')} --> ${stampMs(g.end, '.')}\n${g.s}\n`).join('\n')}`;
/** CSV with a BOM so Excel reads Hindi correctly. Cells that look like formulas are made plain text. */
export const toCsv = (segs: Seg[]) => {
  const cell = (s: string) => `"${(/^[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
  return `\ufeff${hasTimes(segs) ? 'Start,End,Text' : 'Text'}\r\n${segs.map((g) => (g.t >= 0 ? `${clock(g.t, true)},${clock(g.end, true)},${cell(g.s)}` : cell(g.s))).join('\r\n')}`;
};

// ---------- Words and sentences ----------

const STOP = new Set((
  'a about actually after again all also am an and any are as at back be because been before being but by came can come could day did do does doing don done down each even every few first for from get gets getting give go goes going gonna good got gotta great had has have having he her here hers him his how i if im in into is isn it its just kind kinda know let like little ll look lot made make makes many may maybe me mean more most much must my need no not now of off oh ok okay on one only or other our out over own people pretty probably put quite re really right said same say says see she should so some something sort still stuff such take than that the their them then there these they thing things think this those three through time to too two uh um under up us use ve very wanna want wants was way we well went were what when where which while who why will with won would yeah yes you your yours ' +
  'music applause laughter foreign today start starts started ' +
  'है हैं हूँ हूं हो था थी थे का की के को से में मैं पर और या तो ही भी नहीं ना न यह ये वह वो वे इस उस इन उन एक जो कि कर करना करते करता करती किया करके कुछ क्या क्यों कैसे कब कहाँ अब तब जब तक बहुत अगर लेकिन मगर हम आप तुम मेरा मेरे मेरी आपका आपके आपकी आपको हमारा हमारे अपना अपने अपनी गया गई गए रहा रही रहे सकते सकता सकती होता होती होते हुआ हुई हुए लिए साथ बाद वाला वाले वाली जैसे फिर दो सब यहाँ वहाँ बात चीज मतलब ' +
  'आहे आहेत होते होता होती आणि व किंवा पण हा ही हे तो ती ते या त्या मी तू आम्ही तुम्ही आपण काय कसे कसा कशी का मध्ये वर साठी नाही असे असा अशी केले करून एक खूप मग जर तर आता ' +
  'hai hain ho tha thi ka ki ke ko se mein main par aur ya toh bhi nahi nahin yeh ye woh wo jo kar karna karte kya kaise kyun ab jab tak bahut agar lekin hum aap tum mera mere apna apne raha rahe rahi liye matlab ' +
  'el la los las un una unos de del en y que por para con se su sus al lo es son le les des et une est dans pour pas sur au aux du der die das und ist nicht ein eine mit von zu den dem da do em um uma os as dos das não com yang dan di ini itu untuk dengan'
).split(/\s+/));

type Segmenter = { segment(s: string): Iterable<{ segment: string; index: number; isWordLike?: boolean }> };
const segmenter = (granularity: 'word' | 'sentence'): Segmenter | null => ('Segmenter' in Intl ? new (Intl as any).Segmenter(undefined, { granularity }) : null);
const WORD = segmenter('word'), SENT = segmenter('sentence');

const words = (s: string): string[] => {
  const low = s.toLowerCase().replace(/[’']/g, "'");
  const list = WORD ? [...WORD.segment(low)].filter((x) => x.isWordLike).map((x) => x.segment) : low.match(/[\p{L}\p{M}\p{N}']+/gu) ?? [];
  return list.map((w) => w.replace(/'(s|re|ve|ll|t|d|m)$/, ''));
};
export const wordCount = (segs: Seg[]) => segs.reduce((n, g) => n + words(g.s).length, 0);
const content = (s: string) => words(s).filter((w) => !STOP.has(w) && !/^\d+$/.test(w) && ([...w].length > 2 || /[^\u0000-\u024f]/.test(w)));

/** Remove sound tags like [Music], the >> speaker marks and names in capitals such as "ANNA LEE:". */
const speech = (s: string) => s.replace(/(^|[.?!\]-] )\p{Lu}[\p{Lu}.'-]+(?: \p{Lu}[\p{Lu}.'-]*){0,3}: /gu, '$1').replace(/\[[^\]]{1,30}\]|\((?:music|applause|laughter)\)|>>+|♪+/gi, ' ').replace(/\s+/g, ' ').trim();

/** Join caption lines into sentences. Auto captions often have no full stops, so those are grouped by length. */
export function toUnits(segs: Seg[]): Unit[] {
  const lines = segs.map((g) => ({ t: g.t, s: speech(g.s) })).filter((g) => g.s);
  const all = lines.map((g) => g.s).join(' ');
  const stops = (all.match(/[.!?।॥。？！]/g) ?? []).length;
  const n = words(all).length;
  if (!n) return [];
  if (stops >= n / 60) {
    const starts: [number, number][] = []; // [character offset, time]
    let at = 0;
    for (const g of lines) { starts.push([at, g.t]); at += g.s.length + 1; }
    const sentences = SENT
      ? [...SENT.segment(all)].map((x) => ({ i: x.index, s: x.segment }))
      : [...all.matchAll(/[^.!?।॥。？！]+[.!?।॥。？！]*\s*/g)].map((m) => ({ i: m.index!, s: m[0] }));
    let k = 0;
    return sentences.map(({ i, s }) => {
      while (k + 1 < starts.length && starts[k + 1][0] <= i) k++;
      return { t: starts[k][1], s: s.trim() };
    }).filter((u) => u.s);
  }
  const out: Unit[] = [];
  let cur: Unit | null = null, len = 0;
  for (const g of lines) {
    if (cur) cur.s += ` ${g.s}`; else cur = { ...g };
    len += words(g.s).length;
    if (len >= 22) { out.push(cur); cur = null; len = 0; }
  }
  if (cur) out.push(cur);
  return out;
}

/** Readable paragraphs of about 90 words, each with its start time. */
export function toParagraphs(segs: Seg[]): Unit[] {
  const out: Unit[] = [];
  let len = 0;
  for (const u of toUnits(segs)) {
    const n = words(u.s).length;
    if (!out.length || len + n > 90) { out.push({ ...u }); len = n; } else { out[out.length - 1].s += ` ${u.s}`; len += n; }
  }
  return out;
}

// ---------- Summary ----------

const count = (list: string[]) => { const m = new Map<string, number>(); for (const w of list) m.set(w, (m.get(w) ?? 0) + 1); return m; };
const title = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Words and two-word phrases that come up most. */
function topics(units: Unit[], max: number): string[] {
  const single = new Map<string, number>(), pair = new Map<string, number>();
  for (const u of units) {
    const w = words(u.s);
    const ok = new Set(content(u.s));
    w.forEach((x, i) => {
      if (!ok.has(x)) return;
      single.set(x, (single.get(x) ?? 0) + 1);
      const y = w[i + 1];
      if (y && y !== x && ok.has(y)) pair.set(`${x} ${y}`, (pair.get(`${x} ${y}`) ?? 0) + 1);
    });
  }
  const ranked = [...[...pair].filter(([, n]) => n >= 2).map(([k, n]) => [k, n * 2.2] as const), ...single].sort((a, b) => b[1] - a[1]);
  const out: string[] = [];
  for (const [k] of ranked) {
    if (out.length >= max) break;
    const parts = k.split(' ');
    if (!out.some((o) => o.split(' ').some((p) => parts.some((q) => p === q || p === `${q}s` || q === `${p}s`)))) out.push(k);
  }
  return out;
}

/**
 * Extractive summary: picks the speaker's own most representative sentences.
 * The transcript is cut into equal parts and each part gives its best sentences, so the end of a long video is not ignored.
 */
export function summarise(segs: Seg[], size: 'short' | 'medium' | 'long' = 'medium', perPart = 220): Summary {
  const units = toUnits(segs);
  if (!units.length) return { points: [], topics: [], sections: [] };
  const lists = units.map((u) => content(u.s));
  const freq = count(lists.flat());
  const top = Math.max(1, ...freq.values());
  const score = units.map((u, i) => {
    const uniq = new Set(lists[i]);
    if (uniq.size < 3) return 0;
    let s = 0;
    for (const w of uniq) s += Math.sqrt(freq.get(w)! / top);
    const n = words(u.s).length;
    s /= Math.sqrt(uniq.size + 4);
    if (n < 7) s *= 0.5;
    if (n > 32) s *= 32 / n;
    if (/--|…/.test(u.s)) s *= 0.6; // broken-off speech reads badly on its own
    if (/\?$/.test(u.s)) s *= 0.6; // answers say more than questions
    return s;
  });
  const total = lists.flat().length;
  const want = Math.min(Math.ceil(units.length * 0.6), { short: 4, medium: 8, long: 14 }[size]);

  const pick = (from: number, to: number, n: number, taken: Set<number>): number[] => {
    const got: number[] = [];
    const order = Array.from({ length: to - from }, (_, k) => from + k).sort((a, b) => score[b] - score[a]);
    for (const i of order) {
      if (got.length >= n || !score[i]) break;
      if (taken.has(i)) continue;
      const mine = new Set(lists[i]);
      const same = [...taken].some((j) => { const o = new Set(lists[j]); let c = 0; for (const w of mine) if (o.has(w)) c++; return c / Math.min(mine.size, o.size) > 0.6; });
      if (same) continue;
      taken.add(i); got.push(i);
    }
    return got;
  };

  const taken = new Set<number>();
  const step = units.length / want;
  for (let p = 0; p < want; p++) pick(Math.floor(p * step), Math.floor((p + 1) * step), 1, taken);
  const points = [...taken].sort((a, b) => a - b).map((i) => units[i]);

  // Sections: equal parts, each named by the words used there more than elsewhere.
  const parts = Math.max(1, Math.min(8, Math.round(total / perPart), units.length));
  const cuts = Array.from({ length: parts + 1 }, (_, p) => Math.floor((p * units.length) / parts));
  const sections = parts < 2 ? [] : cuts.slice(0, -1).map((from, p): Section => {
    const to = cuts[p + 1];
    const local = count(lists.slice(from, to).flat());
    const named = [...local].filter(([, n]) => n >= 2).map(([w, n]) => [w, (n * n) / freq.get(w)!] as const).sort((a, b) => b[1] - a[1]);
    const name: string[] = [];
    for (const [w] of named) { if (name.length === 3) break; if (!name.some((x) => x.startsWith(w) || w.startsWith(x))) name.push(w); }
    return {
      t: units[from].t,
      title: name.length ? title(name.join(', ')) : `Part ${p + 1}`,
      points: pick(from, to, 2, new Set()).sort((a, b) => a - b).map((i) => units[i]),
      text: units.slice(from, to).map((u) => u.s).join(' '),
    };
  });
  return { points, topics: topics(units, 10), sections };
}

// ---------- Questions ----------

/** Words that make a dull question even when they are said often. */
const DULL = new Set('doesn didn wasn isn aren weren hasn haven hadn won wouldn couldn shouldn ain super always never often sometimes usually maybe anything everything nothing something someone everyone anyone another other others different example examples trying using doing being having talking talk talked thinking looking saying called call calls works work working want wanted need needs used uses getting giving taking around without within between through together already almost enough today tomorrow yesterday simple small large good better best next last whole kind sort lots number people person basically literally obviously definitely certainly particular certain important similar able else also only very much many less least away back down सबसे पहले हमेशा कभी'.split(' '));

export type Question = { t: number; before: string; after: string; options: string[]; right: number };

/**
 * Fill-in-the-blank questions: a sentence the speaker said, with one main word taken out.
 * The wrong options are other main words from the same transcript, so nothing is invented.
 */
export function questions(segs: Seg[], max = 10): Question[] {
  const units = toUnits(segs);
  const lists = units.map((u) => content(u.s).filter((w) => !DULL.has(w) && !/['’]/.test(w) && [...w].length > (/[^\u0000-\u024f]/.test(w) ? 2 : 3)));
  const freq = count(lists.flat());
  const alike = (a: string, b: string) => { const n = Math.max(3, Math.min(a.length, b.length) - 2); return a.slice(0, n) === b.slice(0, n); };
  const worth = (w: string) => (freq.get(w)! > 1 ? Math.sqrt(freq.get(w)!) : 0.5) * Math.min([...w].length, 9);
  const least = lists.flat().length > 400 ? 3 : 1; // in a long talk, a main word is said several times
  const pool = [...freq.keys()].filter((w) => freq.get(w)! >= least).sort((a, b) => worth(b) - worth(a)).slice(0, 60);
  if (pool.length < 4) return [];

  const out: Question[] = [];
  const used = new Set<string>();
  const make = (i: number): Question | null => {
    const s = units[i].s, n = words(s).length;
    if (n < 6 || n > 34 || /--|…|\?$/.test(s)) return null;
    for (const w of [...new Set(lists[i])].sort((a, b) => worth(b) - worth(a))) {
      if (used.has(w) || freq.get(w)! < least) continue;
      const hit = [...s.matchAll(new RegExp(`(?<![\\p{L}\\p{M}\\p{N}])${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{M}\\p{N}])`, 'giu'))];
      if (hit.length !== 1) continue; // said twice in the sentence: the answer would show
      const wrong: string[] = [];
      for (let k = 0; k < pool.length && wrong.length < 3; k++) {
        const o = pool[(k + i) % pool.length];
        if (!alike(o, w) && !lists[i].some((x) => alike(x, o)) && !wrong.some((x) => alike(x, o))) wrong.push(o);
      }
      if (wrong.length < 3) continue;
      used.add(w);
      const right = (out.length * 3 + w.length) % 4, at = hit[0].index!;
      const options = [...wrong]; options.splice(right, 0, w);
      return { t: units[i].t, before: s.slice(0, at), after: s.slice(at + hit[0][0].length), options, right };
    }
    return null;
  };

  // One from each equal part, so the questions cover the whole video.
  const want = Math.min(max, Math.floor(units.length / 2));
  for (let p = 0; p < want; p++) {
    const from = Math.floor((p * units.length) / want), to = Math.floor(((p + 1) * units.length) / want);
    const order = Array.from({ length: to - from }, (_, k) => from + k)
      .sort((a, b) => Math.max(0, ...lists[b].map(worth)) - Math.max(0, ...lists[a].map(worth)));
    for (const i of order) { const x = make(i); if (x) { out.push(x); break; } }
  }
  return out;
}

/** Cut long text at spaces, for tools with an input limit. */
export function chunk(text: string, max: number): string[] {
  const out: string[] = [];
  let rest = text.trim();
  while (rest.length > max) {
    const cut = Math.max(rest.lastIndexOf('. ', max) + 1, rest.lastIndexOf('\n', max));
    const at = cut > max / 2 ? cut : rest.lastIndexOf(' ', max) > 0 ? rest.lastIndexOf(' ', max) : max;
    out.push(rest.slice(0, at).trim()); rest = rest.slice(at).trim();
  }
  if (rest) out.push(rest);
  return out;
}
