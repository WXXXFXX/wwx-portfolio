// 验证苹果式滚动驱动（scrubbed）动效：可逆 + hero 圆角恒定
import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';

const BASE = 'http://127.0.0.1:4321';
const OUT = 'D:/DSH工作目录/wwx-portfolio/.shots';
mkdirSync(OUT, { recursive: true });

const b = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'],
});
const p = await b.newPage();
await p.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
await p.goto(BASE, { waitUntil: 'networkidle2' });
await new Promise((r) => setTimeout(r, 1200));

const probe = async () =>
  p.evaluate(() => {
    const h = document.querySelector('.hero__visual');
    const cs = getComputedStyle(h);
    const r = h.getBoundingClientRect();
    const card = document.querySelector('[data-scrub]');
    return {
      heroRadius: cs.borderRadius,
      heroTransform: cs.transform,
      heroLeft: +r.left.toFixed(1),
      heroRight: +r.right.toFixed(1),
      heroWidth: Math.round(r.width),
      vw: innerWidth,
      cardP: card ? card.style.getPropertyValue('--p') || '(unset)' : 'n/a',
      cardTransform: card ? getComputedStyle(card).transform : 'n/a',
    };
  });

console.log('=== 顶端 scrollY=0 ===');
const top = await probe();
console.log(JSON.stringify(top));
await p.screenshot({ path: `${OUT}/10-hero-top.png` });

console.log('=== 滚到 60vh ===');
await p.evaluate(() => window.scrollTo(0, window.innerHeight * 0.6));
await new Promise((r) => setTimeout(r, 400));
console.log(JSON.stringify(await probe()));

console.log('=== 滚回顶端（关键：作品卡必须倒放回 0）===');
await p.evaluate(() => window.scrollTo(0, 0));
await new Promise((r) => setTimeout(r, 400));
const back = await probe();
console.log(JSON.stringify(back));

console.log('=== 作品卡进入视口（--p 应为 1）===');
await p.evaluate(() => document.querySelector('#works').scrollIntoView());
await new Promise((r) => setTimeout(r, 600));
const works = await probe();
console.log(JSON.stringify(works));
await p.screenshot({ path: `${OUT}/12-works-scrub.png` });

// 断言
const results = [];
const radiusOk = top.heroRadius === back.heroRadius && top.heroRadius !== '0px';
results.push([radiusOk, `hero 圆角恒定 ${top.heroRadius}（顶端与滚动后一致，非 0）`]);
const insetOk = top.heroLeft > 0 && top.heroRight < top.vw;
results.push([insetOk, `hero 卡片落在版心内 left=${top.heroLeft} right=${top.heroRight} vw=${top.vw}`]);
const noScale = top.heroTransform === 'none' && back.heroTransform === 'none';
results.push([noScale, 'hero 无缩放（卡片静态，一个元素只做一件事）']);
const cardReversible = back.cardP === '0.0000' && works.cardP === '1.0000';
results.push([cardReversible, `作品卡可逆：顶端 ${back.cardP} → 作品区 ${works.cardP}`]);

console.log('\n=== 结果 ===');
for (const [ok, msg] of results) console.log(ok ? `PASS ${msg}` : `FAIL ${msg}`);

await b.close();
process.exit(results.every(([ok]) => ok) ? 0 : 1);
