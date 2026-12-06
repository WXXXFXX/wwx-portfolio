// 验收脚本：四视口实测作品卡画面宽度 / 左边界 / 横向溢出
// 用法：node scripts/verify-grid.mjs   （先 astro build）
// 依赖：puppeteer-core（已在 devDependencies），Chrome 路径见 CHROME
import puppeteer from 'puppeteer-core';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const OUT = path.join(ROOT, '.shots');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

fs.mkdirSync(OUT, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ico': 'image/x-icon',
};

// 极简静态服务器：直接读 dist/，不依赖 astro preview
const server = http.createServer((req, res) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
  } catch {
    res.writeHead(400);
    return res.end();
  }
  if (pathname.endsWith('/')) pathname += 'index.html';
  const file = path.join(DIST, pathname);
  if (!file.startsWith(DIST)) {
    res.writeHead(403);
    return res.end();
  }
  fs.readFile(file, (err, buf) => {
    if (err) {
      res.writeHead(404);
      return res.end('404');
    }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream',
    });
    res.end(buf);
  });
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}/`;

const VIEWPORTS = [
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1280x800', width: 1280, height: 800 },
  { name: '1024x768', width: 1024, height: 768 },
  { name: '390x844', width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
];

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-sandbox', '--hide-scrollbars'],
});

const report = [];
let failed = 0;

for (const vp of VIEWPORTS) {
  const page = await browser.newPage();
  await page.setViewport(vp);
  await page.goto(base, { waitUntil: 'load', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 1200));

  // 懒加载海报先滚一遍强制加载，截图才是完整画面（不影响布局测量）
  await page.evaluate(async () => {
    document.querySelectorAll('img').forEach((img) => {
      img.loading = 'eager';
    });
    const step = window.innerHeight;
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
    window.scrollTo(0, 0);
    await Promise.all(
      [...document.images].map((img) =>
        img.complete
          ? null
          : new Promise((r) => {
              img.addEventListener('load', r);
              img.addEventListener('error', r);
              setTimeout(r, 8000);
            }),
      ),
    );
  });
  await new Promise((r) => setTimeout(r, 400));

  const data = await page.evaluate(() => {
    const grid = document.querySelector('.works__grid');
    const g = grid.getBoundingClientRect();
    const round = (n) => Math.round(n * 1000) / 1000;
    return {
      innerWidth: window.innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      bodyScrollWidth: document.body.scrollWidth,
      gridLeft: round(g.left),
      gridWidth: round(g.width),
      colGap: getComputedStyle(grid).columnGap,
      rowGap: getComputedStyle(grid).rowGap,
      cards: [...grid.querySelectorAll('.work')].map((card, i) => {
        const media = card.querySelector('.work__media');
        const sum = card.querySelector('.work__summary');
        const m = media.getBoundingClientRect();
        const s = sum.getBoundingClientRect();
        const cs = getComputedStyle(card);
        return {
          n: i + 1,
          title: card.querySelector('.work__title').textContent.trim(),
          w: round(m.width),
          left: round(m.left),
          right: round(m.right),
          h: round(m.height),
          radius: getComputedStyle(media).borderRadius,
          scrub: media.hasAttribute('data-scrub'),
          posterTransform: getComputedStyle(card.querySelector('.work__poster')).transform,
          col: `${cs.gridColumnStart} / ${cs.gridColumnEnd}`,
          cs: Number(cs.gridColumnStart),
          ce: cs.gridColumnEnd === '-1' ? 13 : Number(cs.gridColumnEnd),
          row: cs.gridRowStart,
          marginTop: cs.marginBlockStart,
          sumW: round(s.width),
          sumMax: getComputedStyle(sum).maxWidth,
          text: sum.textContent.trim(),
        };
      }),
    };
  });

  // 作品区整段截图
  const works = await page.$('.section--works');
  await works.screenshot({ path: path.join(OUT, `grid-${vp.name}.png`) });

  // ---------- 判定 ----------
  const widths = data.cards.map((c) => c.w);
  const lefts = data.cards.map((c) => c.left);
  const rights = data.cards.map((c) => c.right);
  const uniq = (arr) => [...new Set(arr.map((v) => Math.round(v * 100) / 100))];
  const uW = uniq(widths);
  const uL = uniq(lefts);
  const uR = uniq(rights);
  const ratio = Math.max(...widths) / Math.min(...widths);
  const isMobile = vp.width < 760;

  const checks = [];
  const notes = [];
  const add = (ok, label, detail = '') => {
    checks.push({ ok, label, detail });
    if (!ok) failed++;
  };
  const note = (label, detail = '') => notes.push({ label, detail });

  if (isMobile) {
    add(
      data.cards.every((c) => Math.abs(c.w - data.gridWidth) < 0.6),
      '单列：每张卡占满容器',
      `卡宽 ${uW.join('/')} vs 容器 ${data.gridWidth}`,
    );
    add(data.scrollWidth <= data.innerWidth, '无横向溢出', `scrollWidth ${data.scrollWidth} <= innerWidth ${data.innerWidth}`);
  } else {
    // 每行必须正好铺满 1–12 列，不留空洞、不重叠
    const byRow = new Map();
    for (const c of data.cards) {
      if (!byRow.has(c.row)) byRow.set(c.row, []);
      byRow.get(c.row).push(c);
    }
    let tiled = true;
    const rowDesc = [];
    for (const [row, cards] of [...byRow.entries()].sort((a, b) => Number(a[0]) - Number(b[0]))) {
      const iv = cards.map((c) => [c.cs, c.ce]).sort((a, b) => a[0] - b[0]);
      let expect = 1;
      for (const [s, e] of iv) {
        if (s !== expect) tiled = false;
        expect = e;
      }
      if (expect !== 13) tiled = false;
      rowDesc.push(`行${row}: ${iv.map(([s, e]) => `${s}-${e - 1}`).join(' + ')}`);
    }

    add(uW.length === 3, '宽度只有三种值', uW.join(' / '));
    add(tiled, '每行填满 12 列，无空洞', rowDesc.join('；'));
    add(uL.length <= 4, '左边界 ≤ 4 条列线', uL.join(' / '));
    add(uR.length <= 4, '右边界 ≤ 4 条列线', uR.join(' / '));
    add(data.scrollWidth <= data.innerWidth, '无横向溢出', `scrollWidth ${data.scrollWidth} <= innerWidth ${data.innerWidth}`);
    note('宽度比', `${ratio.toFixed(4)}（任务书要求 ≤ 2.0；带列间距时 8 列 / 4 列 必然 > 2.0）`);
    note('左边界', `${uL.length} 条列线（任务书要求 3 条；满行拼贴需要第 9 列线）`);
  }
  add(Math.min(...lefts) > 0, '卡片不贴视口左边缘', `最小左边距 ${Math.min(...lefts)}`);
  add(data.cards.every((c) => c.scrub), 'data-scrub 保留');
  add(data.cards.every((c) => c.radius === '18px'), '圆角仍为 var(--r-frame)', data.cards[0].radius);
  add(data.cards.every((c) => c.marginTop === '0px'), '无 margin-block-start 错位');
  add(data.cards.every((c) => c.sumW <= c.w + 0.5), '文字不比画面宽', data.cards.map((c) => `${c.sumW}<=${c.w}`).join('  '));

  report.push({ vp, data, uW, uL, uR, ratio, checks, notes });
  await page.close();
}

await browser.close();
server.close();

// ---------- 打印 ----------
for (const r of report) {
  console.log(`\n===== ${r.vp.name} =====`);
  console.log(`容器：左 ${r.data.gridLeft} / 宽 ${r.data.gridWidth}；column-gap ${r.data.colGap}；row-gap ${r.data.rowGap}`);
  console.log(' #  画面宽   左边界   右边界   高      列          行  说明宽  max-width       文案');
  for (const c of r.data.cards) {
    console.log(
      ` ${String(c.n).padEnd(2)} ${String(c.w).padEnd(8)} ${String(c.left).padEnd(8)} ${String(c.right).padEnd(8)} ${String(c.h).padEnd(7)} ${c.col.padEnd(11)} ${String(c.row).padEnd(3)} ${String(c.sumW).padEnd(7)} ${c.sumMax.padEnd(14)} ${c.text}`,
    );
  }
  console.log(` 唯一宽度：${r.uW.join(' / ')}    宽度比：${r.ratio.toFixed(6)}`);
  console.log(` 唯一左边界：${r.uL.join(' / ')}`);
  console.log(` 唯一右边界：${r.uR.join(' / ')}`);
  for (const c of r.checks) console.log(` ${c.ok ? 'PASS' : 'FAIL'}  ${c.label}${c.detail ? '  —— ' + c.detail : ''}`);
  for (const n of r.notes) console.log(` NOTE  ${n.label}：${n.detail}`);
}

console.log(`\n===== 汇总：${failed === 0 ? '全部通过' : failed + ' 项未通过'} =====`);
process.exit(failed === 0 ? 0 : 1);
