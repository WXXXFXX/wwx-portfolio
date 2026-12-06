// 以真实访客身份走完整条路径，截图 + 收集问题
import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';

const BASE = 'http://127.0.0.1:4321';
const OUT = 'D:/DSH工作目录/wwx-portfolio/.shots/ux';
mkdirSync(OUT, { recursive: true });

const b = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'],
});

const p = await b.newPage();
await p.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });

const problems = [];
p.on('console', (m) => {
  if (m.type() === 'error' || m.type() === 'warning') problems.push(`[console.${m.type()}] ${m.text().slice(0, 160)}`);
});
p.on('requestfailed', (r) => {
  const u = r.url();
  if (!u.includes('.mp4')) problems.push(`[reqfail] ${u.replace(BASE, '')} ${r.failure()?.errorText}`);
});
p.on('response', (r) => {
  if (r.status() >= 400) problems.push(`[http ${r.status()}] ${r.url().replace(BASE, '')}`);
});

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const shot = (name) => p.screenshot({ path: `${OUT}/${name}.png` });

// ---------- 1. 落地：首屏 ----------
const t0 = Date.now();
await p.goto(BASE, { waitUntil: 'networkidle2' });
console.log(`落地耗时 ${Date.now() - t0}ms`);
await wait(1500);
await shot('01-land');

// 首屏可见性：什么都不滚，能看到什么
console.log('首屏可见:', JSON.stringify(await p.evaluate(() => {
  const vis = (sel) => {
    const e = document.querySelector(sel);
    if (!e) return null;
    const r = e.getBoundingClientRect();
    return { top: Math.round(r.top), bottom: Math.round(r.bottom), inView: r.top < innerHeight && r.bottom > 0 };
  };
  return {
    nav: vis('.nav'), title: vis('.hero__title'), video: vis('.hero__visual'),
    play: vis('.hero__play'), lede: vis('.hero__lede'), stats: vis('.hero__stats'),
    vh: innerHeight,
  };
})));

// ---------- 2. 第一次滚动：找作品 ----------
await p.evaluate(() => window.scrollTo(0, 500));
await wait(600);
await shot('02-scroll500');

// 逐段滚动截图，看每一屏的节奏
let y = 900;
let i = 3;
while (y < 6000 && i < 12) {
  await p.evaluate((yy) => window.scrollTo(0, yy), y);
  await wait(700);
  await shot(`${String(i).padStart(2, '0')}-y${y}`);
  const h = await p.evaluate(() => document.documentElement.scrollHeight);
  if (y >= h - 900) break;
  y += 900;
  i++;
}

// ---------- 3. hover 作品卡 ----------
await p.evaluate(() => document.querySelector('#works').scrollIntoView());
await wait(800);
const card = await p.$('.work__link');
if (card) {
  await card.hover();
  await wait(1200);
  await shot('20-hover-card1');
  console.log('hover 后雪碧图:', JSON.stringify(await p.evaluate(() => {
    const m = document.querySelector('.work__media');
    const s = m?.querySelector('.work__sprite');
    return {
      previewing: m?.classList.contains('is-previewing'),
      spriteReady: s?.classList.contains('is-ready'),
      spriteBg: s ? getComputedStyle(s).backgroundImage.slice(0, 60) : null,
      posterOpacity: m?.querySelector('.work__poster') ? getComputedStyle(m.querySelector('.work__poster')).opacity : null,
    };
  })));
}

// ---------- 4. 点进详情 ----------
await p.evaluate(() => document.querySelector('.work__link').click());
await wait(2500);
console.log('详情页 URL:', p.url());
await shot('21-detail-land');

// 点播放
const playBtn = await p.$('[data-player-play]');
if (playBtn) {
  await playBtn.click();
  await wait(2500);
  await shot('22-detail-playing');
  console.log('播放状态:', JSON.stringify(await p.evaluate(() => {
    const v = document.querySelector('.player__video');
    const f = document.querySelector('.player__frame');
    return {
      state: f?.dataset.state, src: v?.currentSrc?.split('/').pop(),
      paused: v?.paused, t: +v?.currentTime?.toFixed(2), duration: +v?.duration?.toFixed(2),
      controls: v?.controls, label: document.querySelector('[data-quality]')?.textContent?.trim(),
    };
  })));
  // 拖到中段，看画质标签是否变了
  await p.evaluate(() => { const v = document.querySelector('.player__video'); v.currentTime = v.duration * 0.5; });
  await wait(3000);
  await shot('23-detail-mid');
  console.log('中段状态:', JSON.stringify(await p.evaluate(() => {
    const v = document.querySelector('.player__video');
    return { src: v?.currentSrc?.split('/').pop(), t: +v?.currentTime?.toFixed(2), label: document.querySelector('[data-quality]')?.textContent?.trim() };
  })));
}

// ---------- 5. 详情页往下滚 ----------
await p.evaluate(() => window.scrollTo(0, 900));
await wait(700);
await shot('24-detail-scroll');
await p.evaluate(() => window.scrollTo(0, 99999));
await wait(700);
await shot('25-detail-bottom');

// ---------- 6. about ----------
await p.goto(`${BASE}/about`, { waitUntil: 'networkidle2' });
await wait(1200);
await shot('30-about-top');
await p.evaluate(() => window.scrollTo(0, 800));
await wait(600);
await shot('31-about-mid');
await p.evaluate(() => window.scrollTo(0, 99999));
await wait(600);
await shot('32-about-bottom');

// ---------- 7. 键盘可达性 ----------
await p.goto(BASE, { waitUntil: 'networkidle2' });
await wait(1000);
const tabOrder = [];
for (let n = 0; n < 12; n++) {
  await p.keyboard.press('Tab');
  await wait(120);
  tabOrder.push(await p.evaluate(() => {
    const a = document.activeElement;
    const r = a.getBoundingClientRect();
    const cs = getComputedStyle(a);
    return {
      tag: a.tagName.toLowerCase(),
      text: (a.textContent || a.getAttribute('aria-label') || '').trim().slice(0, 24),
      visible: r.width > 0 && r.height > 0,
      outline: cs.outlineStyle + ' ' + cs.outlineWidth + ' ' + cs.outlineColor,
      focusVisible: a.matches(':focus-visible'),
    };
  }));
}
console.log('Tab 顺序:'); tabOrder.forEach((t, n) => console.log(`  ${n + 1}. ${JSON.stringify(t)}`));
await shot('40-keyboard-focus');

// ---------- 8. 移动端 ----------
const m = await b.newPage();
await m.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
await m.goto(BASE, { waitUntil: 'networkidle2' });
await wait(1500);
await m.screenshot({ path: `${OUT}/50-m-land.png` });
await m.evaluate(() => window.scrollTo(0, 700));
await wait(600);
await m.screenshot({ path: `${OUT}/51-m-scroll.png` });
await m.evaluate(() => document.querySelector('#works').scrollIntoView());
await wait(800);
await m.screenshot({ path: `${OUT}/52-m-works.png` });
await m.evaluate(() => window.scrollTo(0, 99999));
await wait(600);
await m.screenshot({ path: `${OUT}/53-m-bottom.png` });
// 移动端点进详情
await m.goto(`${BASE}/works/ka`, { waitUntil: 'networkidle2' });
await wait(1200);
await m.screenshot({ path: `${OUT}/54-m-detail.png` });
// 触摸目标尺寸
console.log('移动端触摸目标:', JSON.stringify(await m.evaluate(() => {
  const small = [];
  document.querySelectorAll('a, button').forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0 && (r.width < 44 || r.height < 44)) {
      small.push({ text: (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 20), w: Math.round(r.width), h: Math.round(r.height) });
    }
  });
  return { overflowX: document.documentElement.scrollWidth > innerWidth, smallTargets: small.slice(0, 12) };
})));

console.log('\n=== 控制台/网络问题 ===');
console.log(problems.length ? [...new Set(problems)].join('\n') : '无');

await b.close();
