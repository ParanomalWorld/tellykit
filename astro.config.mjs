import { defineConfig } from 'astro/config';

// Change `site` to your real domain before deploying (used for canonical URLs + sitemap).
export default defineConfig({
  site: 'https://kaamkit.pages.dev',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  vite: { worker: { format: 'es' } },
});
