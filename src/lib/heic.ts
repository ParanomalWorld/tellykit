// iPhone HEIC photos. Safari opens them itself; other browsers get a converter (libheif, WebAssembly) that runs
// in a worker on this device. The converter is about 500 KB, so it is only downloaded when a HEIC photo needs it.
import { toast } from './toast';
import { say } from './say';

const NAME = /\.hei[cf]$/i;
const BRANDS = /hei[cxms]|hev[cxms]/;

/** Quick check from the name and type. Windows and some Android apps give HEIC files an empty type. */
export const looksHeic = (f: File) => /hei[cf]/i.test(f.type) || NAME.test(f.name);

/** Real check from the file's first bytes, which also catches HEIC photos renamed to .jpg. */
export async function isHeic(f: Blob): Promise<boolean> {
  const head = String.fromCharCode(...new Uint8Array(await f.slice(0, 64).arrayBuffer()));
  const size = (head.charCodeAt(2) << 8) | head.charCodeAt(3);
  return head.slice(4, 8) === 'ftyp' && BRANDS.test(head.slice(8, size));
}

/**
 * Let desktop file pickers show .heic files, which "image/*" alone can hide.
 * Phones are left alone: they already list HEIC photos, and iPhones hand over a ready JPG only while the page asks for plain "image/*".
 */
export function allowHeic(input: HTMLInputElement) {
  const mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  if (!mobile && input.accept.includes('image/*') && !input.accept.includes('.heic')) input.accept += ',.heic,.heif';
}

type Reply = { id: number; img?: ImageBitmap; error?: string };
type Job = { ok: (img: ImageBitmap) => void; fail: (e: Error) => void };
const jobs = new Map<number, Job>();
let worker: Worker | null = null;
let nextId = 0;
let idle: ReturnType<typeof setTimeout> | undefined;

function stop(message?: string) {
  worker?.terminate();
  worker = null;
  if (message) jobs.forEach((j) => j.fail(new Error(message)));
  jobs.clear();
}

function start(): Worker {
  const w = new Worker(new URL('./heic.worker.ts', import.meta.url), { type: 'module' });
  w.onmessage = ({ data }: MessageEvent<Reply>) => {
    const job = jobs.get(data.id);
    jobs.delete(data.id);
    if (data.img) job?.ok(data.img); else job?.fail(new Error(data.error));
    // Large photos leave the converter holding a lot of memory, so let it go once it is not needed.
    if (!jobs.size) idle = setTimeout(() => stop(), 20000);
  };
  w.onerror = () => stop(say('The iPhone photo converter could not load. Check your internet connection and try again.'));
  return w;
}

export function decodeHeic(file: Blob): Promise<ImageBitmap> {
  clearTimeout(idle);
  if (!worker) { worker = start(); toast(say('Opening iPhone photo…'), 'info'); }
  return new Promise((ok, fail) => {
    const id = nextId++;
    jobs.set(id, { ok, fail });
    worker!.postMessage({ id, file });
  });
}
