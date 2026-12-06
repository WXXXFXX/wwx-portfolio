# WWX · 作品集

剪辑师 / 后期 个人作品集。Astro 7 + 纯静态。

## 开发

```bash
export PATH="/d/DSH工作目录/.tools/bin:$PATH"
pnpm install
pnpm dev        # http://localhost:4321
pnpm build      # 输出到 dist/
pnpm preview    # 预览构建产物
```

## 目录

```
src/
  data/works.ts        作品数据（唯一数据源）
  styles/tokens.css    设计令牌（颜色/字号/间距/缓动）
  styles/global.css    全局样式与排版原语
  layouts/BaseLayout   页面骨架（播放头、时间码、入场、View Transitions）
  components/
    Nav.astro          固定导航（滚动后毛玻璃）
    Hero.astro         首屏：左侧标题 + 右侧放映窗（点击展开全屏）
    WorkCard.astro     作品卡（hover 雪碧图预览 + 四角角标 + IN/OUT 时间码）
    Footer.astro       联系区
  pages/
    index.astro        首页（作品 / 剧集 / 包装 / 工具）
    about.astro        关于（自述 + 数据 + 时间线）
    works/[slug].astro 作品详情（播放器 + 三行元数据 + 中英双语正文）
    404.astro          素材丢失彩蛋页
public/
  media/               转码后的视频、海报、雪碧图
```

## 设计约束（改样式前请先读）

- 蓝色 `#3964FE` **只做墨点**，全站面积 ≤5%。禁止蓝色填充按钮、蓝色 hero 背景、蓝紫渐变。
- 视频框圆角 **2px**，不是 16px。
- 灰色只有三级：`--ink` / `--body` / `--muted`。
- 分隔靠留白（120–160px），全站横线 ≤6 条。
- 深色区块只用 `#101010`，**不用深蓝**。
- 动效只动 `transform` / `opacity`，遵守 `prefers-reduced-motion`。

## 添加新作品

1. 把成片放进 `public/media/`，命名 `<slug>-1080.mp4` / `<slug>-720.mp4` / `<slug>-poster.jpg` / `<slug>-sprite.jpg`
2. 在 `src/data/works.ts` 的 `works` 数组里加一条
3. `pnpm build`

转码参数见 `scripts/encode.md`。

## 性能预算

| 项 | 目标 | 当前 |
|---|---|---|
| 首屏 HTML+CSS+JS | ≤250KB gzip | 待测 |
| hero 视频 | ≤3.5MB | 2.0MB |
| poster | ≤80KB | ~100KB |
| LCP (4G) | ≤2.0s | 待测 |

## 部署

`dist/` 是纯静态，可直接拖到 Cloudflare Pages / Vercel / 任意对象存储。
国内受众建议：主站 Cloudflare Pages + 视频走境内 OSS/COS + CDN（需 ICP 备案子域）。
