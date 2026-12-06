// 临时验收脚本：截图 + 交互验证。验收后删除。
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';

const OUT = 'D:/DSH工作目录/wwx-portfolio/.shots'; // 截图输出目录，已 gitignore
fs.mkdirSync(OUT, { recursive: true });

const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const browser = await puppeteer.launch({
  executablePath: chrome,
  headless: 'new',
  args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'],
});

const errors = [];
const log = [];

async function shot(page, name) {
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: false });
}

const page = await browser.newPage();
page.on('console', (m) => { if (m.type() === 'error') errors.push(`[console] ${m.text()}`); });
page.on('pageerror', (e) => errors.push(`[pageerror] ${e.message}`));
page.on('requestfailed', (r) => errors.push(`[reqfail] ${r.url()} ${r.failure()?.errorText}`));
page.on('response', (r) => { if (r.status() >= 400) errors.push(`[http ${r.status()}] ${r.url()}`); });

// ---------- 桌面首页 ----------
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
await page.goto('http://127.0.0.1:4321/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise((r) => setTimeout(r, 1200));
await shot(page, '01-home-desktop');

// hero 选源
log.push('hero picked = ' + await page.$eval('.hero__video', (v) => v.dataset.picked));
log.push('hero src = ' + await page.$eval('.hero__video', (v) => v.currentSrc));

// 滚动到作品区，测 hover 雪碧图
await page.evaluate(() => document.querySelector('#works').scrollIntoView());
await new Promise((r) => setTimeout(r, 900));
await shot(page, '02-works-desktop');

const card = await page.$('[data-work] .work__media');
const box = await card.boundingBox();
await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
await new Promise((r) => setTimeout(r, 1400));
log.push('is-previewing = ' + await page.$eval('[data-work] .work__media', (m) => m.classList.contains('is-previewing')));
log.push('sprite is-ready = ' + await page.$eval('[data-work] .work__sprite', (s) => s.classList.contains('is-ready')));
log.push('sprite bgpos = ' + await page.$eval('[data-work] .work__sprite', (s) => s.style.backgroundPosition));
await shot(page, '03-works-hover-sprite');

await page.mouse.move(5, 5);
await new Promise((r) => setTimeout(r, 500));
log.push('after leave is-previewing = ' + await page.$eval('[data-work] .work__media', (m) => m.classList.contains('is-previewing')));

// 滚动进度条
await page.evaluate(() => window.scrollTo(0, 2000));
await new Promise((r) => setTimeout(r, 400));
log.push('progress = ' + await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--progress')));

// ---------- 详情页：播放器 ----------
await page.goto('http://127.0.0.1:4321/works/yijing/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise((r) => setTimeout(r, 800));
await shot(page, '04-detail-idle');

const playBtn = await page.$('[data-player-play]');
const pb = await playBtn.boundingBox();
await page.mouse.click(pb.x + pb.width / 2, pb.y + pb.height / 2);
await new Promise((r) => setTimeout(r, 1500));
log.push('state after click = ' + await page.$eval('.player__frame', (f) => f.dataset.state));
log.push('quality label = ' + await page.$eval('[data-player-quality]', (e) => e.textContent));
log.push('current src = ' + await page.$eval('.player__video', (v) => v.currentSrc));
await shot(page, '05-detail-playing');

// 等升级
await new Promise((r) => setTimeout(r, 5000));
log.push('state after wait = ' + await page.$eval('.player__frame', (f) => f.dataset.state));
log.push('quality after upgrade = ' + await page.$eval('[data-player-quality]', (e) => e.textContent));
log.push('src after upgrade = ' + await page.$eval('.player__video', (v) => v.currentSrc));
log.push('currentTime kept = ' + await page.$eval('.player__video', (v) => v.currentTime.toFixed(2)));
await shot(page, '06-detail-upgraded');

// ---------- 404 ----------
await page.goto('http://127.0.0.1:4321/404.html', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise((r) => setTimeout(r, 500));
log.push('404 nav color = ' + await page.$eval('.nav', (n) => getComputedStyle(n).color));
await shot(page, '07-404');

// ---------- 移动端 ----------
const m = await browser.newPage();
m.on('pageerror', (e) => errors.push(`[mobile pageerror] ${e.message}`));
await m.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await m.goto('http://127.0.0.1:4321/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise((r) => setTimeout(r, 1200));
log.push('mobile hero picked = ' + await m.$eval('.hero__video', (v) => v.dataset.picked));
log.push('mobile sprite skipped = ' + await m.evaluate(() => document.querySelectorAll('.work__sprite.is-ready').length === 0));
await m.screenshot({ path: `${OUT}/08-home-mobile.png`, fullPage: false });

// ---------- about ----------
await page.setViewport({ width: 1440, height: 900 });
await page.goto('http://127.0.0.1:4321/about/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise((r) => setTimeout(r, 700));
await shot(page, '09-about');

// 邮箱可选中
log.push('mail user-select = ' + await page.$eval('.about__contact a', (a) => getComputedStyle(a).userSelect));

await browser.close();

console.log('===== LOG =====');
log.forEach((l) => console.log(l));
console.log('===== ERRORS (' + errors.length + ') =====');
errors.forEach((e) => console.log(e));
