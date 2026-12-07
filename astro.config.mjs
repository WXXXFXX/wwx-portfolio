import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://wwx-portfolio.pages.dev',
  build: { inlineStylesheets: 'auto' },
  vite: {
    build: { cssMinify: 'lightningcss' }
  }
});
