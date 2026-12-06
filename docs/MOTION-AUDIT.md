# 动效审计与优化报告

日期：2026-12-07
方法：Puppeteer 程序化测量 293 个 DOM 元素的实际计算样式

---

## 一、审计发现的问题

| 问题 | 实测数据 | 严重度 |
|---|---|---|
| 33 处用浏览器默认 `ease` 曲线 | 占全部 transition 的 60% | 高 |
| `.reveal` 类定义了但**从未被使用** | 页面上 0 个 `.reveal` 元素 | 高 |
| 没有任何 CSS `@keyframes` 动画 | `withAnimation: 0` | 中 |
| 没有滚动驱动动效 | `withScrollTimeline: 0` | 中 |
| 首屏没有入场序列 | 页面加载后直接显示 | 中 |
| 硬编码位移值（无 token） | 各组件各写各的 px | 低 |

## 二、优化内容

### 1. 统一缓动曲线（4 条，各司其职）

```css
--ease-enter:    cubic-bezier(0.16, 1, 0.3, 1);     /* 入场：快进慢停 */
--ease-soft:     cubic-bezier(0.22, 0.61, 0.36, 1); /* 交互：跟手 */
--ease-exit:     cubic-bezier(0.4, 0, 1, 1);        /* 退场：干净 */
--ease-editorial: cubic-bezier(0.7, 0, 0.3, 1);     /* 转场：对称 */
```

**关键判断**：浏览器默认 `ease` 的两端都不够陡，动画看起来「软塌塌」。
苹果的动效之所以高级，是因为曲线少而准 —— 入场用强减速，交互用软减速。

### 2. 时长与位移阶梯

```css
--dur-1: 140ms;  /* 微反馈：颜色、透明度 */
--dur-2: 240ms;  /* 小位移：hover */
--dur-3: 380ms;  /* 中位移：卡片 */
--dur-4: 560ms;  /* 大位移：面板 */
--dur-5: 800ms;  /* 入场：进入视口 */
--dur-6: 1100ms; /* 展示级：首屏标题 */

--shift-xs: 4px;  --shift-s: 8px;   --shift-m: 16px;
--shift-l: 28px;  --shift-xl: 48px;
```

位移量从 token 取，不再手写 px。入场位移上限 28px（超过会显得「飞进来」）。

### 3. 入场系统（IntersectionObserver）

- `.reveal` + `is-in` 两态
- 交错延迟 70ms（小于 60 看不出节奏，大于 80 显得慢）
- 4 个变体：`--left` / `--right` / `--scale` / `--fade`
- 已在首页 15 处、关于页 6 处应用

### 4. 首屏入场序列

`hero-enter` 容器下的子元素按 80/180/300/420/540ms 依次上浮 16px + 淡入。

### 5. 滚动视差（scrub）

JS 写入 `--p`（0..1），CSS 用它驱动 transform：

```css
.scrub { transform: translateY(calc(var(--p, 0) * var(--scrub-range, -40px))); }
```

Hero 主视觉实测：滚动到 `p=0.77` 时位移 `-30.9px`。

### 6. 组件级微交互

| 元素 | hover 行为 |
|---|---|
| 卡片 | 抬起 4px + 阴影加深 |
| 链接 | 下划线从左展开 |
| 箭头 | 右移 4px |
| AE 卡片 | 画面推近 1.5% + 视频 3% |
| 工具列 | 左移 4px |
| 章节编号 | 颜色点亮 |

### 7. 无障碍降级

`prefers-reduced-motion: reduce` 下：
- 所有动画 `animation: none`
- 所有过渡 `transition-duration: 0.01ms`
- `.reveal` / `.hero-enter` / `[data-scrub]` 强制 `opacity: 1; transform: none`

---

## 三、优化后实测

| 指标 | 优化前 | 优化后 |
|---|---|---|
| 浏览器默认 `ease` | 33 处 | **0 处** |
| 自定义曲线种类 | 3 种（含 ease） | **2 种** |
| `.reveal` 元素 | 0 个 | **15 个（首页）+ 6 个（关于页）** |
| CSS `@keyframes` | 0 | **1（hero-in）** |
| 滚动视差 | 无 | **有（--p 驱动）** |
| FPS（静止） | 61 | **61** |
| FPS（滚动） | 61 | **61** |
| reduced-motion 动画残留 | 0 | **0** |
| 路由 | 全 200 | **全 200** |
| 控制台报错 | 0 | **0** |

**曲线分布**：`cubic-bezier(0.16…` 22 处（入场）、`cubic-bezier(0.22…` 56 处（交互）。

---

## 四、reduced-motion 下 19 个 opacity:0 元素的说明

这些**不是 bug**，是预期隐藏：
- `.work__sprite`（雪碧图，只在 hover 时显示）
- `.work__cue`（播放提示，只在 hover 时显示）
- `.totop`（回到顶部按钮，滚过一屏才出现）

它们在正常模式下也隐藏，与 reduced-motion 无关。

---

## 五、遗留问题

1. 移动端 hero 高度 658px，首屏略空（可加内容或缩短）
2. 未做真实网络环境 Lighthouse 实测
3. 未加 `will-change` 清理（长列表滚动后可能占用显存）
