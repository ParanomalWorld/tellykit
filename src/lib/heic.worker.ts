// Decodes HEIC photos off the main thread. Loaded by heic.ts only when needed.
import libheif from 'libheif-js/libheif-wasm/libheif.js';
import wasmUrl from 'libheif-js/libheif-wasm/libheif.wasm?url';

const BAD_FILE = 'This iPhone photo could not be opened. The file may be damaged. Try sharing it as JPG.';
const NO_CONVERTER = 'The iPhone photo converter could not load. Check your internet connection and try again.';

let lib: Promise<any> | null = null;
async function load() {
  const res = await fetch(wasmUrl);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return libheif({ wasmBinary: await res.arrayBuffer() });
}

/** iPhones save in the wider Display P3 colours. Without this, skin tones come out dull. */
function isP3(bytes: Uint8Array) {
  const head = new TextDecoder('latin1').decode(bytes.subarray(0, 65536)).replaceAll('\0', '');
  return head.includes('Display P3');
}

async function decode(heif: any, bytes: Uint8Array): Promise<ImageBitmap> {
  const decoder = new heif.HeifDecoder();
  const images: any[] = decoder.decode(bytes);
  try {
    const image = images.find((i) => i.is_primary()) || images[0];
    if (!image) throw new Error('No image in file');
    const data = new ImageData(image.get_width(), image.get_height(), { colorSpace: isP3(bytes) ? 'display-p3' : 'srgb' });
    await new Promise<void>((ok, fail) => image.display(data, (d: unknown) => (d ? ok() : fail(new Error('Decoding failed')))));
    return await createImageBitmap(data);
  } finally {
    images.forEach((i) => i.free());
    if (decoder.decoder) heif.heif_context_free(decoder.decoder);
  }
}

async function handle({ id, file }: { id: number; file: Blob }) {
  let heif: any;
  try { heif = await (lib ??= load()); } catch { lib = null; postMessage({ id, error: NO_CONVERTER }); return; }
  try {
    const img = await decode(heif, new Uint8Array(await file.arrayBuffer()));
    (postMessage as any)({ id, img }, [img]);
  } catch { postMessage({ id, error: BAD_FILE }); }
}

// One photo at a time, so several large photos never sit in memory together.
let queue: Promise<void> = Promise.resolve();
onmessage = ({ data }) => { queue = queue.then(() => handle(data)); };
