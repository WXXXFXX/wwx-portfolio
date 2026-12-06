// 验证苹果式滚动驱动（scrubbed）动效：可逆、圆角随滚动生长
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
await new Promise(r => setTimeout(r, 1200));

const probe = async () => p.evaluate(() => {
  const h = document.querySelector('[data-scrub-hero]');
  const cs = getComputedStyle(h);
  const card = document.querySelector('[data-scrub]');
  return {
    p: h.style.getPropertyValue('--p') || '(unset)',
    radius: cs.borderRadius,
    transform: cs.transform,
    cardP: card ? (card.style.getPropertyValue('--p') || '(unset)') : 'n/a',
  };
});

console.log('=== 顶端 scrollY=0 ===');
console.log(JSON.stringify(await probe()));
await p.screenshot({ path: `${OUT}/10-hero-top.png` });

console.log('=== 滚到 60vh（--p 应为 1）===');
await p.evaluate(() => window.scrollTo(0, window.innerHeight * 0.6));
await new Promise(r => setTimeout(r, 400));
console.log(JSON.stringify(await probe()));
await p.screenshot({ path: `${OUT}/11-hero-scrubbed.png` });

console.log('=== 滚回顶端（关键：必须倒放回 0）===');
await p.evaluate(() => window.scrollTo(0, 0));
await new Promise(r => setTimeout(r, 400));
const back = await probe();
console.log(JSON.stringify(back));
console.log(back.p === '0.0000' ? 'PASS 可逆' : `FAIL 未倒放，--p=${back.p}`);

console.log('=== 作品卡进入视口 ===');
await p.evaluate(() => document.querySelector('#works').scrollIntoView());
await new Promise(r => setTimeout(r, 600));
console.log(JSON.stringify(await probe()));
await p.screenshot({ path: `${OUT}/12-works-scrub.png` });

console.log('=== 触屏：无 hover，雪碧图应跳过 ===');
const m = await b.newPage();
await m.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await m.goto(BASE, { waitUntil: 'networkidle2' });
await new Promise(r => setTimeout(r, 1000));
await m.evaluate(() => window.scrollTo(0, window.innerHeight * 0.6));
await new Promise(r => setTimeout(r, 400));
console.log(JSON.stringify(await m.evaluate(() => {
  const h = document.querySelector('[data-scrub-hero]');
  return { p: h.style.getPropertyValue('--p'), radius: getComputedStyle(h).borderRadius };
})));
await m.screenshot({ path: `${OUT}/13-mobile-scrub.png` });

await b.close();
