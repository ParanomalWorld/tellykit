// Image engine: decode → frame (zoom/pan/fit) → encode to a target KB range.

import { decodeHeic, isHeic } from './heic';
import { say } from './say';

export type Fit = 'cover' | 'contain';
export type Mime = 'image/jpeg' | 'image/png' | 'image/webp';

export async function decode(file: File): Promise<ImageBitmap | HTMLImageElement> {
  try {
    return await createImageBitmap(file, { imageOrientation: 'from-image' } as any);
  } catch {
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.decoding = 'async';
      img.src = url;
      await img.decode();
      return img;
    } catch {
      if (await isHeic(file)) return await decodeHeic(file);
      throw new Error(say('This file is not an image we can read. Use JPG, PNG, WebP or HEIC.'));
    } finally {
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  }
}

export const dims = (img: ImageBitmap | HTMLImageElement) =>
  'naturalWidth' in img ? { w: img.naturalWidth, h: img.naturalHeight } : { w: img.width, h: img.height };

/** URL to show `file` in an <img>. Most browsers cannot display HEIC, so those get a small JPG copy of the decoded photo. */
export async function previewUrl(file: File, img: ImageBitmap | HTMLImageElement, max = 1200): Promise<string> {
  if (!(await isHeic(file))) return URL.createObjectURL(file);
  const { w, h } = dims(img);
  const s = Math.min(1, max / Math.max(w, h));
  return URL.createObjectURL(await toBlob(frame(img, w * s, h * s), 'image/jpeg', 0.85));
}

/**
 * Draw `img` onto a w×h canvas.
 * cover: fills the frame (crops), zoom ≥ 1 zooms further, px/py (0..1) choose which part is kept.
 * contain: whole image visible, padded with `bg`.
 */
export function frame(
  img: ImageBitmap | HTMLImageElement, w: number, h: number,
  opts: { fit?: Fit; zoom?: number; px?: number; py?: number; bg?: string | null } = {},
): HTMLCanvasElement {
  const { fit = 'cover', zoom = 1, px = 0.5, py = 0.5, bg = '#ffffff' } = opts;
  const { w: iw, h: ih } = dims(img);
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
  const ctx = c.getContext('2d')!;
  if (bg) { ctx.fillStyle = bg; ctx.fillRect(0, 0, c.width, c.height); }
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  const base = fit === 'cover' ? Math.max(c.width / iw, c.height / ih) : Math.min(c.width / iw, c.height / ih);
  const s = base * (fit === 'cover' ? zoom : 1);
  const dw = iw * s, dh = ih * s;
  const dx = fit === 'cover' ? (c.width - dw) * px : (c.width - dw) / 2;
  const dy = fit === 'cover' ? (c.height - dh) * py : (c.height - dh) / 2;
  // Large downscales look much better when done in halving steps.
  drawStepped(ctx, img, iw, ih, dx, dy, dw, dh);
  return c;
}

function drawStepped(ctx: CanvasRenderingContext2D, img: CanvasImageSource, iw: number, ih: number, dx: number, dy: number, dw: number, dh: number) {
  let src: CanvasImageSource = img, sw = iw, sh = ih;
  while (sw / 2 > dw * 1.5 && sh / 2 > dh * 1.5) {
    const t = document.createElement('canvas');
    t.width = Math.round(sw / 2); t.height = Math.round(sh / 2);
    const tc = t.getContext('2d')!;
    tc.imageSmoothingQuality = 'high';
    tc.drawImage(src, 0, 0, sw, sh, 0, 0, t.width, t.height);
    src = t; sw = t.width; sh = t.height;
  }
  ctx.drawImage(src, 0, 0, sw, sh, dx, dy, dw, dh);
}

export function toBlob(c: HTMLCanvasElement, type: Mime, q?: number): Promise<Blob> {
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('Encoding failed'))), type, q));
}

export type EncodeResult = { blob: Blob; w: number; h: number; quality?: number; padded?: boolean; warn?: string };

/**
 * Encode to the best quality that fits in [minKB, maxKB].
 * - Binary-searches JPEG/WebP quality.
 * - If it can't fit and dimensions are not locked, shrinks dimensions and retries.
 * - If the result is below minKB (JPEG), pads it with comment segments: same pixels, bigger file.
 */
export async function encodeToRange(
  render: (scale: number) => HTMLCanvasElement,
  type: Mime, minKB?: number, maxKB?: number, lockDims = false,
): Promise<EncodeResult> {
  const max = maxKB ? maxKB * 1024 : Infinity;
  const min = minKB ? minKB * 1024 : 0;
  let scale = 1;
  let canvas = render(scale);

  if (type === 'image/png' || !isFinite(max)) {
    let blob = await toBlob(canvas, type, type === 'image/png' ? undefined : 0.92);
    let tries = 0;
    while (blob.size > max && !lockDims && tries++ < 8) {
      scale *= Math.sqrt(max / blob.size) * 0.95;
      canvas = render(scale);
      blob = await toBlob(canvas, type);
    }
    const warn = blob.size > max ? say('PNG cannot reach this size at these dimensions — switch format to JPG.') : undefined;
    return finishMin({ blob, w: canvas.width, h: canvas.height, warn }, type, min);
  }

  for (let attempt = 0; attempt < 8; attempt++) {
    let lo = 0.05, hi = 0.97, best: Blob | null = null, bestQ = 0;
    const top = await toBlob(canvas, type, hi);
    if (top.size <= max) { best = top; bestQ = hi; }
    else {
      for (let i = 0; i < 9; i++) {
        const mid = (lo + hi) / 2;
        const b = await toBlob(canvas, type, mid);
        if (b.size <= max) { best = b; bestQ = mid; lo = mid; } else hi = mid;
      }
    }
    if (best) return finishMin({ blob: best, w: canvas.width, h: canvas.height, quality: bestQ }, type, min);
    if (lockDims) {
      const b = await toBlob(canvas, type, 0.05);
      return { blob: b, w: canvas.width, h: canvas.height, quality: 0.05, warn: say('Could not get under the max KB at this exact pixel size. Try a simpler background or a smaller size.') };
    }
    const smallest = await toBlob(canvas, type, 0.4);
    scale *= Math.min(0.9, Math.sqrt(max / smallest.size) * 0.9);
    canvas = render(scale);
  }
  const b = await toBlob(canvas, type, 0.5);
  return { blob: b, w: canvas.width, h: canvas.height, warn: say('Image is very large; result may exceed the limit.') };
}

async function finishMin(r: EncodeResult, type: Mime, min: number): Promise<EncodeResult> {
  if (r.blob.size >= min) return r;
  if (type !== 'image/jpeg') return { ...r, warn: say('File is {n} KB, below the minimum. Use JPG format to auto-fix.', { n: (r.blob.size / 1024).toFixed(1) }) };
  const target = Math.ceil(min + 512); // small safety margin over the minimum
  return { ...r, blob: await padJpeg(r.blob, target), padded: true };
}

/** Insert JPEG COM (comment) segments after SOI until file reaches `target` bytes. Pixels unchanged. */
export async function padJpeg(blob: Blob, target: number): Promise<Blob> {
  const src = new Uint8Array(await blob.arrayBuffer());
  let need = target - src.length;
  if (need <= 0) return blob;
  const segs: Uint8Array[] = [];
  while (need > 0) {
    const payload = Math.min(65533, Math.max(1, need - 4));
    const len = payload + 2;
    const seg = new Uint8Array(payload + 4);
    seg[0] = 0xff; seg[1] = 0xfe; seg[2] = len >> 8; seg[3] = len & 0xff;
    seg.fill(0x20, 4);
    segs.push(seg);
    need -= seg.length;
  }
  return new Blob([src.slice(0, 2), ...segs, src.slice(2)], { type: 'image/jpeg' });
}

export const extFor = (t: Mime) => (t === 'image/png' ? 'png' : t === 'image/webp' ? 'webp' : 'jpg');
