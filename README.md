# WWX · 作品集

剪辑师 / 后期 个人作品集。Astro 7 + 纯静态，零运行时框架。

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
  styles/global.css    全局样式、排版原语、交互反馈三层
  layouts/BaseLayout   页面骨架（进度条、背景 canvas、入场、View Transitions）
  components/
    Nav.astro          固定导航（滚动后纸色实底）
    Hero.astro         首屏：标题 + 放映窗（点击展开全屏）
    WorkCard.astro     作品卡（hover 雪碧图预览 + 播放角标）
    WxWatermark.astro  作品区 WX 方块底纹（canvas）
    Footer.astro       联系区
  pages/
    index.astro        首页（作品 / 包装 / 工具）
    about.astro        关于（自述 + 数据 + 时间线）
    works/[slug].astro 作品详情（播放器 + 三行元数据 + 中英双语正文）
    404.astro          素材丢失页
public/media/          转码后的视频、海报、雪碧图
```

## 设计语言（改样式前请先读）

**蓝色是主色，不是点缀。** `#3964FE` 用于：标题强调行、统计数字、章节编号、链接 hover、播放按钮、选中态、焦点环、滚动进度条、背景网格。它撑起整个视觉识别，不用刻意压到 5% 以下。

**画框圆角统一 2px**（`--r-frame`）。视频是屏幕，不是卡片。作品卡、详情页播放器、AE 画框、lightbox 全部走这一个值。

**纸色偏冷**，与蓝同族：`--paper #f7f9fc` / `--paper-2 #eef2f9` / `--paper-3 #e2e9f5`。

**墨阶五级**：`--ink`（标题）/ `--ink-2`（正文）/ `--body`（次级）/ `--muted`（元数据）/ `--faint`（仅装饰，不承载信息）。

**暗场只有两处**：404 页与播放器底，用 `--screen #0d1424` + `--screen-ink #f2f6ff`。不用暖黑、不用纯黑。

**背景有两层，都必须淡到「只在空白处隐约察觉」**：
- `.bg-canvas`（fixed）：全页蓝色网格 + 鼠标形变，线色 alpha 0.10
- `.wx-canvas`（作品区）：WX 字母方块底纹，alpha 0.065

这两层一旦调浓就会压住小卡片的说明文字，读起来像渲染故障。**不要为了「更有设计感」去加浓。**

**动效只动 `transform` / `opacity` / `filter`**，不触发重排。所有动效都遵守 `prefers-reduced-motion`。

**交互反馈三层**：hover（桌面，`@media (hover: hover) and (pointer: fine)`）/ press（按下 90ms 内）/ touch（`@media (hover: none)`）。每一层独立写，不要混。

**链接文字必须可选中。** 全局 `a, button` 关掉了 user-select，但 `.foot__mail`、`.about__contact a`、`.prose__p`、`.about__p` 显式打开 —— 否则访客复制不了你的邮箱。

## 添加新作品

1. 成片放进 `public/media/`，命名 `<slug>-1080.mp4` / `<slug>-720.mp4` / `<slug>-poster.jpg` / `<slug>-sprite.jpg`
2. 在 `src/data/works.ts` 的 `works` 数组里加一条
3. `pnpm build`

转码参数见 `scripts/encode.md`。

**雪碧图必须是 6×6 = 36 帧、整图 1920×1080。** CSS 用 `background-size: 600% 600%` 逐帧定位，帧数或行列不对会错位。生成后请实际 hover 看一眼：带烧录字幕或遮幅黑边的帧在预览里非常明显。

## 播放策略

详情页播放器是状态机：`idle → loading → playing ⇄ buffering → error`。

- 先挂 720p 起播（体积小、出画面快）
- 起播顺畅 2.5 秒后，若非省流模式且非 2G/3G，无缝切到 1080p（保留播放位置与播放状态）
- 播放器下方标签显示的是**当前实际播放**的清晰度，不是最高可用清晰度
- 720p 挂了先试 1080p，都挂了才显示错误态与重试按钮

所以 7 部作品的 `-1080.mp4` 都在用，不要当死文件删掉。

## 性能预算

| 项 | 目标 | 实测 |
|---|---|---|
| hero 视频（桌面 1080p） | ≤5MB | 4.41MB |
| hero 视频（移动 720p） | ≤3MB | 2.19MB |
| hero poster | ≤250KB | 190KB |
| 首屏 HTML+CSS+JS | ≤250KB gzip | 未实测 |
| LCP (4G) | ≤2.0s | 未实测 |

hero 视频按视口宽度与网络状况选源：窄屏（≤820px）或省流模式走 720p，其余走 1080p。选源脚本必须同步执行（`is:inline`），晚了浏览器已经按默认 src 发出请求。

`preload` 只加在首页（`preloadHeroPoster`）。其余页面没有 hero，预加载 showreel 海报纯属浪费。

## 部署

`dist/` 是纯静态，可直接拖到 Cloudflare Pages / Vercel / 任意对象存储。

⚠️ **Cloudflare Pages 单文件上限 25MB**，当前 `ka-1080.mp4`（44MB）、`miju-1080.mp4`（39.7MB）、`linchuan-1080.mp4`（38MB）会直接上传失败。要么先压到 25MB 以下，要么视频走境内 OSS/COS + CDN（需 ICP 备案子域），站点只引用外链。

国内受众建议：主站 Cloudflare Pages + 视频走境内 OSS/COS + CDN。

## 已知债务

- 部分成片自带烧录字幕，详情页播放与 hover 预览都会看到（这是成片内容，不是网站问题）
- `@fontsource/noto-serif-sc` 打包 210 个 woff2 分片，可换 variable 版本优化
- 未做真实网络环境 Lighthouse 实测
- `public/` 325MB 已进 git 仓库。作品集不该把媒体纳入版本控制，建议后续 `git rm --cached public/media` 并加进 `.gitignore`
