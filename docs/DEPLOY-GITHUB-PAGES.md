# GitHub Pages 部署指南

日期：2026-12-09
用户名：**WXXXFXX**
仓库名：**wwx-portfolio**
最终网址：**https://wxxxfxx.github.io/wwx-portfolio/**

---

## 一、为什么换到 GitHub Pages

原方案 Cloudflare Workers 已部署成功，但 `*.workers.dev` 域名在国内被 DNS 污染：

| 查询方式 | 返回 |
|---|---|
| 本地 DNS | `157.240.10.36`（Facebook IP）、`2a03:2880:f10e:83:face:b00c:0:25de`（假地址） |
| Google DNS | `104.244.46.165`（真实） |

结果：浏览器 `ERR_CONNECTION_TIMED_OUT`，国内打不开。

各平台实测（本机网络）：

| 平台 | 延迟 | 免费额度 | 结论 |
|---|---|---|---|
| **GitHub Pages** | **729ms** | 100GB/月，仓库 1GB | ✅ 选用 |
| 阿里云 OSS 香港 | 989ms | 5GB 存储 | 需买域名 |
| 阿里云 OSS 国内 | 200ms | 5GB 存储 | 需 ICP 备案 7–20 天 |
| Netlify | 393ms | ❌ 300 积分/月 ≈ 12 次访问 | 额度不够 |
| Cloudflare workers.dev | 超时 | 无限 | 墙 |

本站 242MB，GitHub Pages 100GB/月 ≈ 400 次完整访问，够用。

---

## 二、已完成的配置改动

### `astro.config.mjs`

```js
site: 'https://wxxxfxx.github.io',
base: '/wwx-portfolio',
```

**两处必须同时存在**：
- `site` —— 生成 canonical / og:url / og:image 的绝对 URL
- `base` —— 项目站的子路径。GitHub Pages 把项目仓库挂在 `/<仓库名>/` 下，
  不设 base 的话所有 CSS/JS/图片路径都指向域名根，页面会白底无样式

### 代码里的路径改动（共 39 处）

GitHub Pages 项目站带子路径，所有站内绝对路径都必须加 `base` 前缀：

| 类型 | 改法 |
|---|---|
| 模板属性 | `href="/about"` → `` href={`${BASE}/about`} `` |
| 数据数组 | Nav 的 `links` 数组同样加前缀 |
| srcset | 多分辨率列表每项都要加 |
| CSS 字体 | `url('/fonts/x.woff2')` → `url('../fonts/x.woff2')`（相对路径） |
| JS 锚点 | 判断「是否在首页」从 `'/'` 改为 `BASE` |

每个文件 frontmatter 里声明：
```js
const BASE = import.meta.env.BASE_URL;   // 构建时等于 '/wwx-portfolio'
```

### `_headers` / `_redirects`

这两个是 Cloudflare 专用，**GitHub Pages 会忽略它们**，无害保留。
GitHub Pages 的缓存由它自己的 CDN 策略控制，不能自定义。

---

## 三、部署步骤

### 第 1 步：建仓库

1. 打开 https://github.com/new
2. **Repository name** 填 `wwx-portfolio`
3. 选 **Public**（GitHub Pages 免费版要求 public）
4. **不要**勾选 "Add a README file"（会冲突）
5. 点 **Create repository**

### 第 2 步：提交并推送代码

在项目目录执行（PowerShell 或 Git Bash）：

```bash
cd "D:/DSH工作目录/wwx-portfolio"

# 初始化（如果还没有 .git）
git init
git branch -M main

# 添加所有文件
git add -A

# 提交
git commit -m "feat: WWX 作品集 - 全站 bug 修复与性能优化"

# 关联远程仓库
git remote add origin https://github.com/WXXXFXX/wwx-portfolio.git

# 推送
git push -u origin main
```

⚠️ **注意**：仓库含 242MB 媒体文件，首次推送可能较慢（视上传带宽，5–20 分钟）。
GitHub 单文件限制 100MB、仓库建议 1GB 以内 —— 你最大文件 23.61MB，仓库约 250MB，都合规。

### 第 3 步：开启 GitHub Pages

1. 仓库页面 → **Settings** → 左侧 **Pages**
2. **Source** 选 **Deploy from a branch**
3. **Branch** 选 `main`，目录选 **`/ (root)`**
4. 点 **Save**

⚠️ 关键：因为我们是**把 `dist` 的内容提交到仓库根**（而不是提交源码），
所以分支目录选 `/ (root)`。

### 第 4 步：等构建

1–2 分钟后，页面顶部会显示：
```
Your site is live at https://wxxxfxx.github.io/wwx-portfolio/
```

---

## 四、重要：仓库里放什么？

有两种做法，**本方案用的是「提交 dist 内容」**：

### 方案 A：提交 dist 内容到仓库根（本方案）

仓库根目录直接是 `index.html`、`_astro/`、`media/` 等。

**优点**：不需要 GitHub Actions，不需要构建环境，推送即上线。
**缺点**：源码不在仓库里（或混在一起）。

**操作**：把 `dist` 里的**内容**（不是 dist 文件夹本身）复制到项目根，
然后 `git add -A` 提交。

⚠️ 但这样会和源码混在一起，比较乱。

### 方案 B：用 GitHub Actions 自动构建（更规范，但需改配置）

仓库放源码，GitHub 每次推送自动跑 `npm run build` 再发布 `dist`。

需要加 `.github/workflows/deploy.yml`，并且：
- 仓库要包含 `package.json`、`node_modules` 除外
- GitHub 免费版 Actions 有 2000 分钟/月，够用
- 首次构建要装依赖，约 1–2 分钟

**如果你选这个方案，告诉我，我生成 workflow 文件。**

---

## 五、部署后验证清单

打开 `https://wxxxfxx.github.io/wwx-portfolio/`

- [ ] 首屏：能看到「作品集」+ 完整 16:9 主视觉 + 「7 部作品 / 23 分钟」
- [ ] 样式正常（不是白底黑字无排版）
- [ ] 标题是衬线体（Noto Serif SC），不是系统默认宋体
- [ ] 点任意作品卡进详情页，视频能播
- [ ] 详情页点「返回」，精确回到刚点的那部（不是回到第一张）
- [ ] 手机打开：导航四个入口一行排开，不横向滚动
- [ ] 分享链接到微信，有缩略图

---

## 六、本地已验证

用 Node 起了一个模拟 GitHub Pages 子路径的服务器（`/wwx-portfolio/` 前缀），
实测 11 项全过：

| 项 | 结果 |
|---|---|
| 首页渲染 | ✅ h1=作品集 |
| CSS 生效 | ✅ rgb(247, 249, 252)（不是纯白） |
| 字体加载 | ✅ Noto Serif SC Subset |
| 资源 404 | ✅ 0 个 |
| 导航链接带 base | ✅ /wwx-portfolio/showreel |
| 作品卡链接 | ✅ /wwx-portfolio/works/ka |
| 详情页渲染 | ✅ 《咔》 |
| 详情页海报 | ✅ /wwx-portfolio/media/ka-poster.webp |
| 视频播放 | ✅ 1920×1080，播放正常 |
| 返回定位 | ✅ #work-miju，top=132px |
| Showreel 页 | ✅ /wwx-portfolio/media/showreel-new-1080.mp4 |

---

## 七、将来换自定义域名

如果以后买了域名（比如 `wwx.com`）：

1. 在仓库根加 `CNAME` 文件，内容写域名（如 `wwx.com`）
2. 域名 DNS 加 CNAME 记录指向 `wxxxfxx.github.io`
3. 改 `astro.config.mjs`：
   ```js
   site: 'https://wwx.com',
   // base 删掉（自定义域名是根路径）
   ```
4. 重新构建 + 推送

---

## 八、已知限制

1. **GitHub Pages 国内速度不如阿里云**（729ms vs 200ms），但能用。
2. **不能自定义缓存头**：`_headers` 文件对 GitHub Pages 无效，视频缓存由 GitHub CDN 控制。
3. **仓库 242MB**：首次 clone/push 慢，之后增量更新很快。
4. **`github.io` 偶有波动**：比 `workers.dev` 好很多，但不是 100% 稳定。
   如果将来要绝对稳定，只有阿里云 OSS 国内 + 备案。
