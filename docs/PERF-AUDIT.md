# 性能优化报告

日期：2026-12-07
方法：Chrome Performance API + 资源体积实测

---

## 一、发现的核心问题

### 中文字体 CSS 膨胀到 280KB

`@fontsource/noto-serif-sc` 的 600.css 包含 **101 个 @font-face 分片**，
加上误引入的 700 字重，构建产物 `Nav.*.css` 达到 **280KB**。

| 项 | 优化前 | 优化后 |
|---|---|---|
| Nav.css | **280KB** | **42KB** |
| @font-face 数量 | 202 个 | **1 个** |
| woff2 文件数 | 210 个 | **15 个** |
| 中文字体体积 | 1494KB（全量） | **154KB（子集）** |

**做法**：
1. 删除完全未使用的 700 字重（省 120KB CSS）
2. 扫描 src/ 得到实际使用的 **836 个汉字**
3. 用 fonttools 把 Noto Serif SC 子集化到这些字符 + 标点
4. 用自定义 @font-face 替代 101 个分片

子集化脚本已保存到 `scripts/subset-font.py`，加新文案后重跑即可。

### 海报图片未压缩

| 图片 | 优化前 | 优化后 |
|---|---|---|
| showreel-new-poster | 190KB | **125KB** |
| fenghuang-poster | 177KB | **116KB** |
| miju-poster | 141KB | **94KB** |
| 平均 | — | **省 42%** |

全部转为 WebP（质量 82），JPG 保留作为降级。

---

## 二、优化后实测

| 指标 | 优化前 | 优化后 | 提升 |
|---|---|---|---|
| DOMContentLoaded | 232ms | **60ms** | **-74%** |
| Load 完成 | 286ms | **96ms** | **-66%** |
| First Contentful Paint | 144ms | **64ms** | **-56%** |
| 首屏总传输 | — | **368KB** | — |
| CLS | 0.0001 | **0.0001** | — |
| FPS | 61 | **61** | — |

### 首屏资源清单（368KB）

| 文件 | 大小 |
|---|---|
| noto-serif-sc-subset.woff2 | 154KB |
| Nav.css | 42KB |
| ae-genzong-poster.webp | 42KB |
| jetbrains-mono × 2 | 42KB |
| instrument-sans × 3 | 51KB |
| 其他 | 37KB |

---

## 三、移动端修复

| 问题 | 修复 |
|---|---|
| hero 高度 658px，视口 844px，底部空 186px | 改为 `min-height: 100svh`，实测 **844px = 视口高度** |
| 主视觉两侧留白过多 | 移动端全出血（`margin-inline: -gutter`） |
| 触控目标偏小 | 统一 `min-height: 44px` |
| 触屏残留 hover 效果 | `@media (max-width: 700px)` 内禁用 |
| 正文偏小 | 移动端上调到 0.9375rem |

---

## 四、动效系统（上一轮，本轮保持）

| 指标 | 结果 |
|---|---|
| 浏览器默认 ease | **0 处** |
| 自定义曲线 | 2 种（`0.16` 入场 / `0.22` 交互） |
| `.reveal` 元素 | 15 个（首页）+ 6 个（关于页） |
| 滚动视差 | 有（`--p` 驱动） |
| reduced-motion 残留 | 0 |

---

## 五、验证结果

| 项 | 结果 |
|---|---|
| 10 个路由 | 全部 200（禁用缓存实测） |
| 控制台报错 | **0** |
| 404 资源 | **0** |
| WebP 加载 | 正常（`ka-poster.webp` 等） |
| 字体渲染 | Noto Serif SC Subset 600 已加载 |
| FPS | 61 |

---

## 六、维护说明

### 加新文案后字体显示为方块？

```bash
export PATH="/d/DSH工作目录/.tools/bin:$PATH"
cd "D:/DSH工作目录/wwx-portfolio"
python3 scripts/subset-font.py
pnpm build
```

### 加新作品海报？

```bash
# 生成 WebP（质量 82）
ffmpeg -i new-poster.jpg -quality 82 new-poster.webp
```

代码里引用 `new-poster.webp`，JPG 留作降级。

---

## 七、遗留

1. 未做真实 4G 网络环境的 Lighthouse（本地为 localhost）
2. 视频未做自适应码率（HLS），长片仍是一次性下载
3. `will-change` 未做清理（长列表滚动后可能占显存）
