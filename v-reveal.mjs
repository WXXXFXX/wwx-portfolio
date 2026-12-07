import puppeteer from 'puppeteer-core';
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new', args: ['--no-sandbox','--hide-scrollbars'] });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });
await page.goto('http://127.0.0.1:4321/', { waitUntil: 'networkidle2' });
await new Promise(r => setTimeout(r, 2000));

const before = await page.evaluate(() => {
  const els = [...document.querySelectorAll('.reveal')];
  return { total: els.length, visible: els.filter(e => getComputedStyle(e).opacity === '1').length, isIn: els.filter(e => e.classList.contains('is-in')).length };
});
console.log('BEFORE_SCROLL', JSON.stringify(before));

await page.evaluate(() => window.scrollTo(0, 800));
await new Promise(r => setTimeout(r, 1500));

const after = await page.evaluate(() => {
  const els = [...document.querySelectorAll('.reveal')];
  return { total: els.length, visible: els.filter(e => getComputedStyle(e).opacity === '1').length, isIn: els.filter(e => e.classList.contains('is-in')).length };
});
console.log('AFTER_SCROLL', JSON.stringify(after));

// 检查 initReveal 是否被调用
const hasObserver = await page.evaluate(() => {
  return typeof IntersectionObserver !== 'undefined';
});
console.log('HAS_IO', hasObserver);
await browser.close();
