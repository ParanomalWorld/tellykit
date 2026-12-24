// Mind map drawn as one SVG, so the same picture is shown on the page and saved as a file.
import { clock, type Section, type Unit } from './transcript';
import { esc } from './search';

const FONT = 'system-ui, -apple-system, "Segoe UI", "Noto Sans", sans-serif';
const COLORS = ['#c2416b', '#2f62d9', '#1f8a5b', '#b7791f', '#7a4fd0', '#0f8a94', '#c4512d', '#5b6b86'];
const pen = document.createElement('canvas').getContext('2d')!;

/** Break text into lines that fit, with "..." when it is longer than `max` lines. */
function wrap(text: string, width: number, font: string, max: number): string[] {
  pen.font = font;
  const out: string[] = [];
  let line = '';
  // Languages without spaces are cut between characters.
  for (const w of text.split(/\s+/).flatMap((x) => (pen.measureText(x).width > width ? [...x] : [`${x} `]))) {
    if (line && pen.measureText((line + w).trimEnd()).width > width) { out.push(line.trimEnd()); line = w; } else line += w;
  }
  if (line.trim()) out.push(line.trimEnd());
  if (out.length > max) { out.length = max; out[max - 1] = `${out[max - 1].replace(/[\s,.;:।]+$/, '').slice(0, -2)}...`; }
  return out;
}

const box = (x: number, y: number, w: number, lines: string[], size: number, weight: number, fill: string, ink: string, border = fill) => {
  const h = lines.length * size * 1.35 + 18;
  return { h, svg: `<rect x="${x}" y="${y - h / 2}" width="${w}" height="${h}" rx="10" fill="${fill}" stroke="${border}"/>${lines.map((l, i) => `<text x="${x + 12}" y="${y - h / 2 + 9 + size * (1.02 + i * 1.35)}" font-size="${size}" font-weight="${weight}" fill="${ink}">${esc(l)}</text>`).join('')}` };
};
const curve = (x1: number, y1: number, x2: number, y2: number, c: string) => `<path d="M${x1} ${y1}C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2} ${y2}" fill="none" stroke="${c}" stroke-width="2.5"/>`;

export function mindMap(title: string, sections: Section[]): { svg: string; w: number; h: number } {
  const X = [16, 256, 500], W = [190, 190, 420], width = X[2] + W[2] + 16;
  const time = (t: number) => (t >= 0 ? `${clock(t)}  ` : '');
  const jump = (u: { t: number }) => (u.t >= 0 ? ` data-seek="${u.t}"` : '');
  const h = (lines: string[], size: number) => lines.length * size * 1.35 + 18;
  let y = 16, links = '', nodes = '';
  const mids: [number, string][] = [];
  sections.forEach((s, i) => {
    const color = COLORS[i % COLORS.length];
    const name = wrap(time(s.t) + s.title, W[1] - 24, `700 15px ${FONT}`, 3);
    const leaves = s.points.map((u: Unit) => ({ u, lines: wrap(time(u.t) + u.s, W[2] - 24, `400 14px ${FONT}`, 3) }));
    const tall = Math.max(h(name, 15), leaves.reduce((n, l) => n + h(l.lines, 14) + 10, -10));
    const mid = y + tall / 2;
    let ly = mid - (leaves.reduce((n, l) => n + h(l.lines, 14) + 10, -10)) / 2;
    for (const l of leaves) {
      const lh = h(l.lines, 14), c = ly + lh / 2;
      links += curve(X[1] + W[1], mid, X[2], c, color);
      nodes += `<g${jump(l.u)}>${box(X[2], c, W[2], l.lines, 14, 400, '#ffffff', '#1b2230', color).svg}</g>`;
      ly += lh + 10;
    }
    nodes += `<g${jump(s)}>${box(X[1], mid, W[1], name, 15, 700, color, '#ffffff').svg}</g>`;
    mids.push([mid, color]);
    y += tall + 24;
  });
  const root = wrap(title, W[0] - 24, `700 17px ${FONT}`, 6);
  const height = Math.max(y - 8, h(root, 17) + 32), mid = height / 2;
  links = mids.map(([m, c]) => curve(X[0] + W[0], mid, X[1], m, c)).join('') + links;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" font-family="${esc(FONT)}"><rect width="${width}" height="${height}" fill="#f7f8fb"/>${links}${nodes}${box(X[0], mid, W[0], root, 17, 700, '#1b2230', '#ffffff').svg}</svg>`;
  return { svg, w: width, h: height };
}

export async function toPng({ svg, w, h }: { svg: string; w: number; h: number }): Promise<Blob> {
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await img.decode();
  const c = document.createElement('canvas');
  c.width = w * 2; c.height = h * 2;
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
  return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('no image'))), 'image/png'));
}
