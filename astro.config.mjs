import { defineConfig } from 'astro/config';

// Change `site` to your real domain before deploying (used for canonical URLs + sitemap).
export default defineConfig({
  site: 'https://zutpat.com',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  vite: {
    worker: { format: 'es' },
    // Audio to text only needs the plain CPU runtime. The WebGPU one is over Cloudflare's 25 MiB limit per file.
    resolve: { alias: [{ find: /^onnxruntime-web\/webgpu$/, replacement: 'onnxruntime-web/wasm' }] },
  },
});
