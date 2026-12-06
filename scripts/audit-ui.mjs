// UI 组件层审计：扫全站实际渲染值，找令牌不一致 / 组件不统一 / 可达性缺口
import puppeteer from 'puppeteer-core';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const BASE = 'http://127.0.0.1:4321';
const PAGES = ['/', '/works/ka', '/about'];

const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox'] });
const p = await b.newPage();
await p.setViewport({ width: 1440, height: 900 });

const buckets = { radius: new Map(), shadow: new Map(), font: new Map(), border: new Map() };
const interactive = [];

for (const u of PAGES) {
  await p.goto(BASE + u, { waitUntil: 'networkidle2' });
  await p.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 450) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
    window.scrollTo(0, 0);
  });
  await new Promise((r) => setTimeout(r, 700));

  const data = await p.evaluate(() => {
    const out = { radius: [], shadow: [], font: [], border: [], inter: [] };
    const vis = (e) => {
      const r = e.getBoundingClientRect();
      const cs = getComputedStyle(e);
      return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none';
    };
    document.querySelectorAll('*').forEach((e) => {
      if (!vis(e)) return;
      const cs = getComputedStyle(e);
      const cls = (e.className || '').toString().split(' ')[0] || e.tagName;
      const rad = cs.borderRadius;
      if (rad && rad !== '0px') out.radius.push({ page: location.pathname, cls, v: rad });
      if (cs.boxShadow && cs.boxShadow !== 'none') out.shadow.push({ page: location.pathname, cls, v: cs.boxShadow.slice(0, 90) });
      const fs = cs.fontSize;
      if (e.children.length === 0 && e.textContent.trim()) out.font.push({ page: location.pathname, cls, v: fs, fw: cs.fontWeight, ff: cs.fontFamily.split(',')[0].replace(/"/g, '') });
      if (parseFloat(cs.borderTopWidth) > 0 || parseFloat(cs.borderBottomWidth) > 0) out.border.push({ page: location.pathname, cls, v: `${cs.borderTopWidth} ${cs.borderTopColor}` });

      const tag = e.tagName;
      if (tag === 'A' || tag === 'BUTTON' || e.hasAttribute('tabindex')) {
        const r = e.getBoundingClientRect();
        out.inter.push({
          page: location.pathname, tag, cls,
          w: Math.round(r.width), h: Math.round(r.height),
          text: (e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 18),
          outline: cs.outlineStyle + ' ' + cs.outlineWidth,
          cursor: cs.cursor,
          focusable: e.tabIndex >= 0 || tag === 'A' || tag === 'BUTTON',
        });
      }
    });
    return out;
  });

  for (const k of ['radius', 'shadow', 'font', 'border']) {
    for (const it of data[k]) {
      const key = it.v;
      if (!buckets[k].has(key)) buckets[k].set(key, []);
      buckets[k].get(key).push(it);
    }
  }
  interactive.push(...data.inter);
}

// ---- 报告 ----
const show = (name, m, limit = 14) => {
  const rows = [...m.entries()].sort((a, b) => b[1].length - a[1].length);
  console.log(`\n=== ${name}：${rows.length} 种不同值 ===`);
  rows.slice(0, limit).forEach(([v, items]) => {
    const cls = [...new Set(items.map((i) => i.cls))].slice(0, 5).join(',');
    console.log(`  ${String(items.length).padStart(4)}×  ${v.slice(0, 74).padEnd(76)} ${cls}`);
  });
  if (rows.length > limit) console.log(`  … 另有 ${rows.length - limit} 种`);
};

show('圆角 border-radius', buckets.radius);
show('阴影 box-shadow', buckets.shadow);
show('字号 font-size（叶子文本）', buckets.font, 18);
show('边框 border', buckets.border, 10);

// 交互元素
console.log(`\n=== 交互元素 ${interactive.length} 个 ===`);
const small = interactive.filter((i) => i.focusable && (i.h < 44 || i.w < 44));
console.log(`触摸目标 < 44px：${small.length} 个`);
small.slice(0, 20).forEach((i) => console.log(`  ${i.page.padEnd(12)} ${i.tag.padEnd(7)} ${String(i.w + '×' + i.h).padEnd(9)} ${i.cls.padEnd(22)} ${i.text}`));

const noCursor = interactive.filter((i) => i.focusable && i.cursor !== 'pointer' && i.tag === 'A');
console.log(`\n链接 cursor 非 pointer：${noCursor.length} 个`);
noCursor.slice(0, 10).forEach((i) => console.log(`  ${i.page.padEnd(12)} ${i.cls.padEnd(22)} cursor=${i.cursor} ${i.text}`));

// 圆角令牌化检查
const TOKEN_R = new Set(['4px', '6px', '8px', '12px', '16px', '18px', '22px', '9999px', '50%']);
const offToken = [...buckets.radius.entries()].filter(([v]) => !TOKEN_R.has(v));
console.log(`\n=== 圆角不在令牌表内：${offToken.length} 种 ===`);
offToken.forEach(([v, items]) => {
  console.log(`  ${String(items.length).padStart(4)}×  ${v.padEnd(30)} ${[...new Set(items.map((i) => i.cls))].slice(0, 4).join(',')}`);
});

await b.close();
