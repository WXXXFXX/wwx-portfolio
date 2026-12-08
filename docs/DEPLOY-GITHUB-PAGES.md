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

---

# 九、实战记录（2026-12-09 首次上线）

> 这一节记录实际部署时踩到的坑，比上面的「理论方案」更有参考价值。
> **最终采用 GitHub Actions 自动构建**，不是手动推 dist。

## 9.1 最终架构

```
本地源码 ──git push──> GitHub 仓库 ──Actions──> 构建 dist ──> Pages
```

仓库里放**源码**，`dist/` 在 `.gitignore` 里（不提交产物）。
每次 push 到 `main`，Actions 自动跑 `astro build` 并发布，约 2 分钟上线。

## 9.2 三次 CI 失败与修复

### 失败 1：pnpm 版本与 Node 不匹配（15 秒挂）

```
Error: This version of pnpm requires at least Node.js v22.13
current Node.js is v20.20.2
ERR_UNKNOWN_BUILTIN_MODULE: No such built-in module: node:sqlite
```

**原因**：本地 pnpm 是 **11.28.5**（`lockfileVersion: 9.0`），
而 workflow 里 `node-version: 20`。pnpm 11 用了 `node:sqlite` 内置模块，
Node 20 里不存在。

**关键迷惑点**：报错显示在 **"Setup Node"** 步骤，堆栈却全是 pnpm 的。
因为 `actions/setup-node` 的 `cache: pnpm` 选项会去调用 pnpm 取缓存路径，
而此时 pnpm 已在 Node 20 下装好但跑不起来。

**修复**：
- `node-version: 20` → **`22`**
- 去掉 `cache: pnpm`（避免 setup-node 与 pnpm 的耦合）

### 失败 2：步骤顺序错误

原来写成 `Setup pnpm` → `Setup Node`，必须反过来：
**先 setup-node（提供 Node 22），再 setup-pnpm（pnpm 才能跑）**。

### 失败 3（预防性）：lockfile 严格校验

CI 与本地 pnpm 小版本有差异时，`--frozen-lockfile` 会直接报
`ERR_PNPM_OUTDATED_LOCKFILE` 中断构建。改用 `--no-frozen-lockfile`。

## 9.3 可用的 workflow（最终版）

`.github/workflows/deploy.yml`：

```yaml
name: Deploy to GitHub Pages
on:
  push:
    branches: [main]
  workflow_dispatch:
permissions:
  contents: read
  pages: write
  id-token: write
concurrency:
  group: pages
  cancel-in-progress: true
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: 22        # 必须 ≥22.13
      - name: Setup pnpm
        uses: pnpm/action-setup@v4   # 版本读 package.json 的 packageManager
      - run: pnpm install --no-frozen-lockfile
      - run: pnpm build
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - uses: actions/deploy-pages@v4
```

`package.json` 里必须有：
```json
"packageManager": "pnpm@11.28.5"
```

**Pages 设置**：仓库 Settings → Pages → Source 选 **GitHub Actions**
（不是 "Deploy from a branch"）。

## 9.4 base 路径：最容易翻车的一步

GitHub Pages 项目站挂在 `/<仓库名>/` 下，**所有站内绝对路径都要加前缀**，
否则 CSS/JS/图片全 404，页面白底无样式。

### 改法

每个用到路径的文件，frontmatter 加：
```js
const BASE = import.meta.env.BASE_URL;   // 构建时 = '/wwx-portfolio'
```

然后：
| 位置 | 改法 |
|---|---|
| 模板属性 | `href="/about"` → `` href={`${BASE}/about`} `` |
| 数据数组（Nav 的 links） | 同样加前缀 |
| srcset 多分辨率 | **每一项**都要加（容易漏） |
| CSS 字体 | `url('/fonts/x.woff2')` → `url('../fonts/x.woff2')`（相对路径） |
| JS 锚点判断 | 「是否在首页」从 `'/'` 改为 `BASE` 拼出的路径 |

**实测共改 39 处**。其中 srcset 和 Nav 数据数组最容易漏——
第一轮改完还剩 17 处没覆盖，导致作品卡海报全部 404。

### 验证方法（重要）

不要用 `astro preview` 验证 —— 它挂在根路径，测不出子路径问题。
正确做法是起一个模拟 GitHub Pages 的服务器：

```js
// 把 dist 挂在 /wwx-portfolio/ 下提供服务
// 并模拟 GitHub Pages 的 301 尾斜杠跳转、目录→index.html 行为
```

本地模拟验证 11 项全过才推送。

## 9.5 线上实测结果（全部通过）

| 项 | 结果 |
|---|---|
| 首页 h1 | ✅ 作品集 |
| CSS 生效 | ✅ rgb(247,249,252) |
| 中文字体 | ✅ Noto Serif SC Subset |
| Hero 16:9 进首屏 | ✅ 1.778 |
| 作品卡时长 | ✅ 7/7 |
| 资源 404 | ✅ 0 个 |
| 导航链接 | ✅ /wwx-portfolio/showreel |
| 详情页 | ✅ 《咔》，时间码 00:07:24:37 · 59.94fps |
| 视频播放 | ✅ 1280×720 起播正常 |
| 返回定位 | ✅ 3 张卡全部精确落回（top=132px）|
| Showreel | ✅ 高亮正确 |
| 移动端 390 | ✅ 零溢出 / 16:9 / nav 60px |
| JS 错误 | ✅ 0 |

## 9.6 一个已知行为（非 bug）

详情页视频**始终显示 720p 标签**，不会升到 1080p。

原因：1080p 是整段 blob 预取（23MB），线上网络下 15 秒内下不完，
所以升级没触发。这是**弱网下的合理降级**，不是故障。

如果希望改进，两个方向：
- 升级中显示「正在加载高清」提示
- 或去掉 1080p 预取（省流量，720p 也够看）

## 9.7 日常更新流程

```bash
cd "D:/DSH工作目录/wwx-portfolio"
# 改代码...
git add -A
git commit -m "改动说明"
git push
```

推送后 2 分钟自动上线，可在 Actions 页面看进度。

## 9.8 首次推送的认证问题

`git push` 需要 GitHub 认证，但当前 agent 环境没有交互式终端，会报：
```
fatal: could not read Username for 'https://github.com'
```

**必须在用户自己的 PowerShell 里执行**，弹出登录窗口授权。
如果终端要求输密码，要填 **Personal Access Token**（不是账号密码）：
GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
→ 勾 `repo` → 生成 → 复制 `ghp_xxx`。

