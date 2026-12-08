# 上线检查清单 · WWX 作品集

检查日期：2026-12-07

---

## ✅ 已通过的检查

### 1. 路由与链接

| 项 | 结果 |
|---|---|
| 11 个页面 | 全部 200 |
| 死链（`#` / 空 href） | **0 个** |
| 图片加载 | 8 张全部成功 |
| 控制台报错 | **0** |
| 404 资源 | **0** |

### 2. SEO / 社交分享

| 项 | 值 |
|---|---|
| title | `WWX —— 剪辑 / 后期` |
| description | `WWX —— 剪辑 / 后期。7 部成片，23 分钟。` |
| og:title | 同 title |
| **og:image** | **绝对 URL** `https://wwx-portfolio.pages.dev/og.png` |
| og:url | 绝对 URL |
| canonical | 绝对 URL |
| lang | `zh-CN` |

### 3. 移动端（390×844）

| 页面 | 横向溢出 |
|---|---|
| 首页 | **0** |
| Showreel | **0** |
| 关于 | **0** |
| 详情 | **0** |

导航高度 60px，作品卡单列，首屏 523px。

### 4. 视频

| 项 | 结果 |
|---|---|
| Showreel | 1920×1080，17 秒，readyState=4（可播放），有控件 |
| 详情页 | poster 正常，data-src 延迟加载 |

### 5. 性能

| 指标 | 值 |
|---|---|
| DOMContentLoaded | **42ms** |
| Load | **60ms** |
| First Contentful Paint | **68ms** |

### 6. 无障碍

| 项 | 结果 |
|---|---|
| h1 数量 | 1（每页一个） |
| 按钮无可访问名称 | **0** |
| 图片缺 alt | 0（装饰图已标 aria-hidden） |
| 焦点环 | 2px 蓝色 outline |

### 7. 构建产物

| 项 | 值 |
|---|---|
| 页面数 | 11 |
| 总体积 | 327MB（媒体 326MB） |
| CSS | 62KB |
| JS | 0（纯静态） |

---

## ⚠️ 上线前你需要处理的 5 件事

### 1. 修改站点域名（**必须**）

`astro.config.mjs` 里现在是占位域名：

```js
site: 'https://wwx-portfolio.pages.dev'
```

**上线前改成你的真实域名**，否则 canonical / og:url 全是错的，会影响 SEO 和分享。

### 2. 补社交链接（**建议**）

`src/pages/about.astro` 里 Bilibili 和 小红书 现在是**不可点的占位**：

```astro
<li><span class="about__contact-todo" aria-disabled="true">Bilibili</span></li>
```

有真实地址后改成：

```astro
<li><a href="https://space.bilibili.com/xxx" target="_blank" rel="noopener">Bilibili</a></li>
```

### 3. 确认视频版权（**必须**）

作品集属于**商业展示**，BGM 需要可商用授权。平台曲库的授权通常**不包含**这个用途。

另外：如果片子里有**客户未公开的项目**，不能放。

### 4. 检查视频体积（**已解决**）

媒体总计已从 326MB 优化到 **268MB**。原先超 Cloudflare Pages 25MB 单文件限制的 4 个文件已重压：

| 文件 | 优化前 | 优化后 |
|---|---|---|
| ka-1080.mp4 | 44.0MB | **24.00MB** |
| miju-1080.mp4 | 39.7MB | **23.11MB** |
| linchuan-1080.mp4 | 38.0MB | **23.29MB** |
| fenghuang-1080.mp4 | 25.2MB | **23.61MB** |

全部 24 个 mp4 现在都 <25MB，可以直接部署到 Cloudflare Pages / Vercel 免费版。

**注意**：ka / miju 压到了 365–380kbps 才进限制。抽帧对比当前素材无明显劣化（室内静态对话，运动量低），但若将来换成高动态素材，同码率会糊——那时建议改用 R2/OSS 托管视频，而不是继续压。

### 5. 选部署平台（**必须**）

| 平台 | 优点 | 缺点 |
|---|---|---|
| **Cloudflare Pages** | 免费、CDN 好、支持大文件 | 国内访问一般 |
| **Vercel** | 部署最简单 | 国内不稳、25MB 限制 |
| **GitHub Pages** | 完全免费 | 无自定义头、国内慢 |
| **阿里云 OSS + CDN** | 国内最快 | 需备案、要花钱 |

**建议**：Cloudflare Pages 起步（免费、免备案），如果国内访问是刚需再迁阿里云（需 ICP 备案，7-20 工作日）。

---

## 📋 部署步骤（Cloudflare Pages）

```bash
# 1. 改域名
# 编辑 astro.config.mjs 的 site 字段

# 2. 构建
export PATH="/d/DSH工作目录/.tools/bin:$PATH"
cd "D:/DSH工作目录/wwx-portfolio"
pnpm build

# 3. 上传 dist/ 到 Cloudflare Pages
#    方式 A：Git 连接（推荐，自动部署）
#    方式 B：直接拖拽 dist 文件夹到 Cloudflare Dashboard
```

**注意**：`dist/` 有 327MB，如果走 Git 会很大。建议：
- 把 `public/media/` 加进 `.gitignore`
- 媒体文件单独上传到对象存储
- 或直接用拖拽部署（不走 Git）

---

## 🔍 上线后自检

部署完成后，在真实环境验证：

- [ ] 首页、Showreel、关于、7 个详情页都能打开
- [ ] 视频能播放（不是黑屏）
- [ ] 手机上打开不横向滚动
- [ ] 分享到微信/微博，有缩略图和标题
- [ ] 用手机 4G 打开，首屏 3 秒内出内容

---

## 已知限制

1. 视频未做 HLS 自适应码率，长片（44MB）在慢网下加载久
2. 未做真实 4G 环境的 Lighthouse（本地测试偏乐观）
3. 中文字体是子集化的，如果之后加新文案出现方块字，需重跑 `scripts/subset-font.py`
