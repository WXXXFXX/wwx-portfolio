# Cloudflare Pages 部署指南

日期：2026-12-08
站点：WWX 作品集（Astro 7.4.14 静态站）

---

## 一、限制核对（已全部通过）

依据 [Cloudflare Pages 官方 Limits 文档](https://developers.cloudflare.com/pages/platform/limits/)：

| 限制项 | 官方值 | 本站实测 | 状态 |
|---|---|---|---|
| 单文件大小 | 25 MiB（26,214,400 B） | 最大 23.61 MB（fenghuang-1080.mp4，94.4%） | ✅ |
| 文件数（免费版） | 20,000 | **122** | ✅ |
| 文件数（拖拽上传） | 1,000 | **122** | ✅ 可直接拖拽 |
| 构建超时 | 20 分钟 | **~1.3 秒** | ✅ |
| 构建次数 | 500 次/月 | — | ✅ |
| 带宽 / 请求数 | 无限 | — | ✅ |

**部署总量：242.3 MB / 122 个文件**

### 接近上限的文件（需留意，但都合规）

| 文件 | 占限 |
|---|---|
| fenghuang-1080.mp4 | 94.4% |
| linchuan-1080.mp4 | 93.2% |
| miju-1080.mp4 | 92.4% |
| bianzhong-1080.mp4 | 91.1% |
| ka-1080.mp4 | 90.5% |

⚠️ **不要再用更高码率重编码这 5 个文件**，否则会突破 25 MiB。如需更高画质，改用 R2。

---

## 二、已配置的 Cloudflare 专用文件

### `public/_headers`（缓存与安全头）

| 路径 | 策略 | 理由 |
|---|---|---|
| `/_astro/*` | `max-age=31536000, immutable` | 文件名含内容 hash，变了 URL 就变 |
| `/fonts/*` | 同上 | 子集化后定稿 |
| `/media/*-poster*.webp` | `max-age=2592000` + stale-while-revalidate | 海报定稿后基本不变 |
| `/media/*-sprite.webp` | 同上 | hover 预览雪碧图 |
| `/media/*.mp4` | `max-age=2592000` + `Accept-Ranges: bytes` | 视频最大（单文件 24MB），支持拖动进度条 |
| `/*.html`、`/` | `max-age=0, must-revalidate` | 更新后访客能立刻看到新版 |

安全头：`X-Content-Type-Options: nosniff`、`X-Frame-Options: SAMEORIGIN`、`Referrer-Policy`、`Permissions-Policy`。

### `public/_redirects`

当前无旧 URL 需迁移，只保留注释说明。将来改 slug 时在此加 301。

---

## 三、部署前必做

### 1. 域名（**已确认，无需改动**）

站点使用 Cloudflare Pages 自动分配的免费子域名：**`https://wwx-portfolio.pages.dev`**

`astro.config.mjs` 的 `site` 已经是这个值，**创建项目时把项目名取为 `wwx-portfolio` 即可**，无需任何改动：

```js
site: 'https://wwx-portfolio.pages.dev',
```

⚠️ 如果创建项目时用了别的名字（比如 `wwx`），实际域名会变成 `https://wwx.pages.dev`，那就要同步改 `astro.config.mjs` 的 `site` 再重新部署，否则 canonical / og:url / og:image 全是错的。

将来绑自定义域名时，也是只改这一行 + 在 Cloudflare 里加 CNAME。

**已实测**：5 个页面的 `canonical` / `og:url` / `og:image` 全部是 `https://wwx-portfolio.pages.dev` 开头的绝对 URL，`og:image` 指向的图片全部可访问（200）。

### 2. 确认视频版权

作品集是**商业展示**，BGM 需可商用授权。平台曲库授权通常不覆盖此用途。
另外：客户未公开的项目不能放。

---

## 四、部署步骤

### 方式 A：Git 连接（推荐，自动部署）

1. 推代码到 GitHub / GitLab
2. Cloudflare Dashboard → Pages → Create a project → Connect to Git
3. 构建设置：
   - Framework preset: **Astro**
   - Build command: `pnpm build`（或 `npm run build`）
   - Build output directory: `dist`
   - Node 版本：18 或以上（环境变量 `NODE_VERSION=20`）
4. Deploy

**注意**：仓库含 241MB 媒体文件，首次 clone 较慢。若不想让媒体进 Git，见第五节。

### 方式 B：Wrangler CLI

```bash
npm i -g wrangler
wrangler pages deploy dist --project-name=wwx-portfolio
```

### 方式 C：拖拽上传

122 个文件 < 1,000 限制，可以直接把 `dist` 文件夹拖进 Cloudflare Dashboard。
**但**：242MB 拖拽可能因浏览器内存/网络中断失败，大站建议用 A 或 B。

---

## 五、媒体体积的长期方案

当前 241MB 媒体在 Git 仓库里，会导致：
- 仓库克隆慢
- 每次改代码都要重新部署 241MB（虽然 Pages 有增量上传）

**建议（非必须）**：把视频移到对象存储，Pages 只放静态页面。

### 方案：Cloudflare R2

1. 建 R2 bucket，上传 `public/media/*.mp4`
2. 绑定自定义域名（如 `media.yourdomain.com`）
3. 改 `src/data/works.ts` 或视频路径逻辑，指向 R2 URL
4. `public/media/` 加进 `.gitignore`

**R2 免费额度**：10GB 存储、Class A 操作 100 万次/月、Class B 操作 1000 万次/月、**出站流量免费**。
本站 241MB 远低于 10GB。

好处：Pages 部署只传 ~1MB，秒级完成；视频走 R2 不占 Pages 文件数。

---

## 六、部署后自检

- [ ] 首页 / Showreel / 关于 / 7 个详情页 / 404 全部能打开
- [ ] 视频能播放（不是黑屏），拖动进度条正常
- [ ] 手机上不横向滚动
- [ ] 分享到微信/微博，有缩略图和标题
- [ ] 手机 4G 打开，首屏 3 秒内出内容
- [ ] 检查响应头：`curl -I https://你的域名/media/ka-1080.mp4` 应有 `Cache-Control: public, max-age=2592000`
- [ ] 检查 `_headers` 生效：`curl -I https://你的域名/_astro/xxx.css` 应有 `immutable`

---

## 七、已知取舍

1. **ka / miju 视频压到 365–380kbps** 才进 25MB 限制。抽帧对比当前素材无明显劣化（室内静态对话，运动量低），但换成高动态素材会糊——那时必须改 R2。
2. **雪碧图 1220px** 是 610px 显示 × 2 倍屏的理论下限，再降会损失 hover 预览清晰度。
3. **woff 旧格式（76KB）** 保留在 dist 里：`@fontsource` 的 `@font-face` 同时声明 woff2 + woff 回退，现代浏览器只下载 woff2（实测 0 个 woff 被下载），woff 仅占部署体积、不影响访问速度。
4. **字体语言子集**已从 5 套（latin/latin-ext/cyrillic/greek/vietnamese）收敛到 latin 一套，字体文件从 31 个降到 9 个。
