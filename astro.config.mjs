import { defineConfig } from 'astro/config';

export default defineConfig({
  // ── 部署目标：GitHub Pages 项目站 ────────────────────────────────────────
  //
  // 网址格式：https://<GitHub 用户名>.github.io/wwx-portfolio/
  //
  // 两处必须同时设置，缺一不可：
  //   site   —— 生成 canonical / og:url / og:image 的绝对 URL
  //   base   —— 项目站的子路径。GitHub Pages 把项目仓库挂在 /<仓库名>/ 下，
  //             不设 base 的话所有 CSS/JS/图片路径都会指向域名根，
  //             页面会变成「白底无样式」。
  //
  // 用户名先留占位符，等确认后替换（见 docs/DEPLOY-GITHUB-PAGES.md）。
  // 如果改用 <用户名>.github.io 作为仓库名（用户站），则 base 要删掉。
  site: 'https://wxxxfxx.github.io',
  base: '/wwx-portfolio',

  build: { inlineStylesheets: 'auto' },
  vite: {
    build: { cssMinify: 'lightningcss' }
  }
});
