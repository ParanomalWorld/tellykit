// PDF engine. pdf-lib edits documents, pdf.js renders pages. Both lazy-loaded.

import { say } from './say';

export async function pdfLib() {
  return await import('pdf-lib');
}

let pdfjsP: Promise<typeof import('pdfjs-dist')> | null = null;
export function pdfjs() {
  if (!pdfjsP) {
    pdfjsP = (async () => {
      const lib = await import('pdfjs-dist');
      const worker = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
      lib.GlobalWorkerOptions.workerSrc = worker;
      return lib;
    })();
  }
  return pdfjsP;
}

export async function loadPdfLib(file: File) {
  const { PDFDocument } = await pdfLib();
  const bytes = await file.arrayBuffer();
  try {
    return await PDFDocument.load(bytes, { ignoreEncryption: false });
  } catch (e: any) {
    if (/encrypt/i.test(e?.message || '')) throw new Error(say('"{name}" is password-protected. Unlock it first.', { name: file.name }));
    throw new Error(say('"{name}" could not be read as a PDF.', { name: file.name }));
  }
}

export async function merge(files: File[]): Promise<Blob> {
  const { PDFDocument } = await pdfLib();
  const out = await PDFDocument.create();
  for (const f of files) {
    const src = await loadPdfLib(f);
    const pages = await out.copyPages(src, src.getPageIndices());
    pages.forEach((p) => out.addPage(p));
  }
  return new Blob([await out.save()], { type: 'application/pdf' });
}

export async function extract(file: File, idx: number[]): Promise<Blob> {
  const { PDFDocument } = await pdfLib();
  const src = await loadPdfLib(file);
  const out = await PDFDocument.create();
  const pages = await out.copyPages(src, idx);
  pages.forEach((p) => out.addPage(p));
  return new Blob([await out.save()], { type: 'application/pdf' });
}

export async function openForRender(file: File) {
  const lib = await pdfjs();
  try {
    return await lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  } catch (e: any) {
    if (e?.name === 'PasswordException') throw new Error(say('This PDF is password-protected.'));
    throw new Error(say('Could not read this PDF.'));
  }
}

/** Render a page to a canvas at the given scale (1 = 72 dpi). */
export async function renderPage(doc: any, n: number, scale: number) {
  const page = await doc.getPage(n);
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(viewport.width); canvas.height = Math.ceil(viewport.height);
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvasContext: ctx, canvas, viewport }).promise;
  const base = page.getViewport({ scale: 1 });
  page.cleanup();
  return { canvas, wPt: base.width, hPt: base.height };
}

const jpg = (c: HTMLCanvasElement, q: number) => new Promise<Blob>((r) => c.toBlob((b) => r(b!), 'image/jpeg', q));

/**
 * Rasterising compressor: each page is re-drawn as a JPEG at decreasing
 * resolution/quality until the file fits `targetKB`. Best for scans/photos.
 */
export async function compress(file: File, targetKB: number, onProgress?: (msg: string) => void) {
  const { PDFDocument } = await pdfLib();
  const doc = await openForRender(file);
  const levels: [number, number][] = [[2, 0.75], [1.6, 0.65], [1.3, 0.55], [1.1, 0.5], [0.9, 0.45], [0.75, 0.4], [0.6, 0.35], [0.5, 0.3], [0.4, 0.25]];
  let last: Blob | null = null;
  for (let li = 0; li < levels.length; li++) {
    const [scale, q] = levels[li];
    onProgress?.(say('Trying level {i}/{n}…', { i: li + 1, n: levels.length }));
    const out = await PDFDocument.create();
    for (let i = 1; i <= doc.numPages; i++) {
      const { canvas, wPt, hPt } = await renderPage(doc, i, scale);
      const img = await out.embedJpg(await (await jpg(canvas, q)).arrayBuffer());
      const page = out.addPage([wPt, hPt]);
      page.drawImage(img, { x: 0, y: 0, width: wPt, height: hPt });
      canvas.width = canvas.height = 0;
    }
    last = new Blob([await out.save()], { type: 'application/pdf' });
    if (last.size <= targetKB * 1024) return { blob: last, level: li + 1, pages: doc.numPages, hit: true };
  }
  return { blob: last!, level: levels.length, pages: doc.numPages, hit: false };
}

export async function imagesToPdf(
  canvases: HTMLCanvasElement[], opts: { size: 'a4' | 'fit'; margin: number; quality: number },
): Promise<Blob> {
  const { PDFDocument } = await pdfLib();
  const out = await PDFDocument.create();
  const A4: [number, number] = [595.28, 841.89];
  for (const c of canvases) {
    const img = await out.embedJpg(await (await jpg(c, opts.quality)).arrayBuffer());
    if (opts.size === 'fit') {
      const w = c.width * 0.75, h = c.height * 0.75; // px → pt at 96dpi
      const p = out.addPage([w + opts.margin * 2, h + opts.margin * 2]);
      p.drawImage(img, { x: opts.margin, y: opts.margin, width: w, height: h });
    } else {
      const landscape = c.width > c.height;
      const [pw, ph] = landscape ? [A4[1], A4[0]] : A4;
      const p = out.addPage([pw, ph]);
      const aw = pw - opts.margin * 2, ah = ph - opts.margin * 2;
      const s = Math.min(aw / c.width, ah / c.height);
      const w = c.width * s, h = c.height * s;
      p.drawImage(img, { x: (pw - w) / 2, y: (ph - h) / 2, width: w, height: h });
    }
  }
  return new Blob([await out.save()], { type: 'application/pdf' });
}

export async function rotate(file: File, by: number, idx: number[] | null): Promise<Blob> {
  const { degrees } = await pdfLib();
  const doc = await loadPdfLib(file);
  doc.getPages().forEach((p, i) => {
    if (idx && !idx.includes(i)) return;
    p.setRotation(degrees((p.getRotation().angle + by + 360) % 360));
  });
  return new Blob([await doc.save()], { type: 'application/pdf' });
}
