// Speech to text on the visitor's device. The audio never leaves this worker.
// The speech model is downloaded from Hugging Face once and then kept by the browser.
import { pipeline, env } from '@huggingface/transformers';
import wasm from 'onnxruntime-web/ort-wasm-simd-threaded.wasm?url';
import mjs from 'onnxruntime-web/ort-wasm-simd-threaded.mjs?url';

// Serve the runtime from our own site instead of the library's default CDN.
env.backends.onnx.wasm!.wasmPaths = { wasm: new URL(wasm, self.location.origin).href, mjs: new URL(mjs, self.location.origin).href };
env.allowLocalModels = false;

export type Job = { pcm: Float32Array; model: string; language: string; english: boolean };
export type Msg =
  | { type: 'load'; done: number; total: number }
  | { type: 'ready' }
  | { type: 'segs'; segs: { t: number; end: number; s: string }[]; at: number }
  | { type: 'done' }
  | { type: 'error'; message: string };

const RATE = 16000;
const post = (m: Msg) => self.postMessage(m);

/** End of the next piece: at most 28 seconds, cut at the quietest moment so words are not split. */
function cutPoint(pcm: Float32Array, from: number): number {
  const max = from + 28 * RATE;
  if (max >= pcm.length) return pcm.length;
  const win = RATE / 10;
  let best = max, low = Infinity;
  for (let p = from + 20 * RATE; p + win <= max; p += win) {
    let e = 0;
    for (let i = p; i < p + win; i++) e += pcm[i] * pcm[i];
    if (e < low) { low = e; best = p + win / 2; }
  }
  return best;
}

/** Whisper invents words on silence, so silent pieces are skipped. */
function silent(pcm: Float32Array): boolean {
  let peak = 0;
  for (let i = 0; i < pcm.length; i += 4) peak = Math.max(peak, Math.abs(pcm[i]));
  return peak < 0.01;
}

self.onmessage = async (e: MessageEvent<Job>) => {
  const { pcm, model, language, english } = e.data;
  try {
    const files = new Map<string, [number, number]>();
    const run = await pipeline('automatic-speech-recognition', `onnx-community/${model}`, {
      device: 'wasm', dtype: 'q8',
      progress_callback: (p: any) => {
        if (p.status !== 'progress' || !p.total) return;
        files.set(p.file, [p.loaded, p.total]);
        let done = 0, total = 0;
        for (const [a, b] of files.values()) { done += a; total += b; }
        post({ type: 'load', done, total });
      },
    });
    post({ type: 'ready' });
    for (let from = 0; from < pcm.length;) {
      const to = cutPoint(pcm, from);
      const piece = pcm.slice(from, to), base = from / RATE, stop = to / RATE;
      const segs: { t: number; end: number; s: string }[] = [];
      if (piece.length > RATE / 5 && !silent(piece)) {
        const r: any = await run(piece, { language, task: english ? 'translate' : 'transcribe', return_timestamps: true, no_repeat_ngram_size: 6 } as any);
        for (const c of r.chunks ?? []) {
          const s = c.text.trim();
          if (s) segs.push({ t: Math.min(stop, base + (c.timestamp[0] ?? 0)), end: Math.min(stop, base + (c.timestamp[1] ?? piece.length / RATE)), s });
        }
      }
      post({ type: 'segs', segs, at: to / pcm.length });
      from = to;
    }
    post({ type: 'done' });
  } catch (err: any) {
    post({ type: 'error', message: String(err?.message ?? err) });
  }
};
