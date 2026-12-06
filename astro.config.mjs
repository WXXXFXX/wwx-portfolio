import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://wwx.studio',
  build: { inlineStylesheets: 'auto' },
  vite: {
    build: { cssMinify: 'lightningcss' }
  }
});
