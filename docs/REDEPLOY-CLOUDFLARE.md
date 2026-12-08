# Cloudflare Workers 重新部署步骤

日期：2026-12-09
站点目录：`D:\DSH工作目录\wwx-portfolio`
待上传：`D:\DSH工作目录\wwx-portfolio\dist`（99 个文件 / 242MB）

---

## 前提确认（已核对）

| 项 | 状态 |
|---|---|
| dist 是否最新 | ✅ 2026-12-09 00:50 构建，比源码新 |
| 文件数 | ✅ 99 个（拖拽上限 1000） |
| 单文件最大 | ✅ 23.61MB（上限 25MiB） |
| 域名配置 | ✅ `https://wwx-portfolio.2284903306.workers.dev` |
| `_headers` / `_redirects` | ✅ 都在 dist 里 |

---

## 部署步骤

### 1. 进入 Workers & Pages

https://dash.cloudflare.com → 左侧 **Workers and Pages**

### 2. 创建应用

点 **Create**（创建应用）→ 选择 **Upload assets**（上传静态资源）
→ 或页面上写「Upload your static files」的那个入口

### 3. 拖文件

- 拖 **`D:\DSH工作目录\wwx-portfolio\dist`** 这个文件夹
- ⚠️ **不要拖项目根目录** `wwx-portfolio`（那有 14,095 个文件，含 node_modules，会报「超过 1000 个文件」）
- 拖对的话会显示「共 99 个文件正在上传」

### 4. 填项目名

输入框里默认是一串随机名（如 `tight-fire-a98d`），**改成 `wwx-portfolio`**

⚠️ 这个名字决定网址：
- 填 `wwx-portfolio` → 网址 `wwx-portfolio.<账户子域>.workers.dev`
- 代码里已写死 `wwx-portfolio.2284903306.workers.dev`，名字必须一致

### 5. 点「部署」

等进度条走完（242MB 可能要几分钟）。

### 6. 记下分配的域名

部署完页面会显示实际网址，格式：

```
https://wwx-portfolio.<你的账户子域>.workers.dev
```

**如果账户子域不是 `2284903306`**，告诉我实际值，我改 `astro.config.mjs` 重新构建，你再传一次。

---

## 部署后验证

### 你能做的

1. 点页面右上角 **「访问」** 按钮
2. 或者手动打开 `https://wwx-portfolio.2284903306.workers.dev`

**预期**：可能超时（原因见下节）。

### 用手机 4G 试

关掉 WiFi，用移动网络打开同一个地址。
- 能打开 → 是你电脑 DNS 污染，换 DNS 即可（见下节）
- 也打不开 → 确实被墙

---

## 已知问题：workers.dev 在国内被 DNS 污染

### 证据（实测）

| 查询方式 | 返回 |
|---|---|
| 本地 DNS 查 `workers.dev` | `157.240.10.36`（Facebook IP）、`2a03:2880:f10e:83:face:b00c:0:25de`（假地址） |
| Google DNS 8.8.8.8 查 | `104.244.46.165`（真实） |
| `workers.cloudflare.com` | 6062ms HTTP 200（能通但慢） |

### 这意味着

- **网站部署是成功的**，文件都在 Cloudflare 上
- **只是你本机解析不到正确 IP**

### 三个解法

**A. 改 hosts（临时，只你自己能看）**

以管理员身份打开 `C:\Windows\System32\drivers\etc\hosts`，加一行：

```
104.244.46.165  wwx-portfolio.2284903306.workers.dev
```

保存后刷新浏览器。
⚠️ Cloudflare IP 会变，失效后要重新查。

**B. 换 DNS（可能有效）**

网络设置 → 把 DNS 改成 `1.1.1.1` 或 `223.5.5.5`（阿里 DNS）。
部分运营商仍会污染，不一定成功。

**C. 绑自定义域名（最彻底，需买域名）**

- 买域名（十几块/年，阿里云/腾讯云/Namecheap）
- 域名 NS 改到 Cloudflare
- Workers 项目 → 设置 → 域和路由 → 添加自定义域
- 走 Cloudflare 代理后，国内通常能访问

---

## 如果决定换平台

`workers.dev` 在国内不稳定是客观事实。若主要给国内的人看，可选：

| 平台 | 实测延迟 | 免费额度 | 备案 | 障碍 |
|---|---|---|---|---|
| GitHub Pages | 729ms | 100GB/月 | 否 | 需 Git，仓库 1GB 够 |
| 阿里云 OSS 香港 | 989ms | 5GB 存储 | 否 | 需买域名 |
| 阿里云 OSS 国内 | 200ms | 5GB 存储 | **需备案 7-20 天** | 最麻烦但最快 |
| Netlify | 393ms | ❌ 300 积分/月 ≈ 12 次访问 | 否 | 额度不够本站 |

**本站 242MB 体积下，GitHub Pages 是免费方案里最实际的**（100GB/月 ≈ 400 次访问）。
