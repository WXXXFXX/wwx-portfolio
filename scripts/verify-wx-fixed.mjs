import puppeteer from 'puppeteer-core';

const URL = 'http://127.0.0.1:4321';
const b = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  args: ['--no-sandbox'],
});
const p = await b.newPage();
await p.setViewport({ width: 1440, height: 900 });
await p.goto(URL, { waitUntil: 'networkidle2' });
await new Promise((r) => setTimeout(r, 1200));

// 滚到 4 个位置：顶端 / 作品区 / 页脚 / 底部
const positions = await p.evaluate(() => {
  const max = document.documentElement.scrollHeight - innerHeight;
  const works = document.querySelector('#works');
  return {
    top: 0,
    works: works ? works.getBoundingClientRect().top + scrollY + 200 : 1200,
    foot: document.querySelector('.foot')
      ? document.querySelector('.foot').getBoundingClientRect().top + scrollY - 300
      : max,
    bottom: max,
  };
});

for (const [name, y] of Object.entries(positions)) {
  await p.evaluate((yy) => window.scrollTo(0, yy), y);
  await new Promise((r) => setTimeout(r, 500));
  const m = await p.evaluate(() => {
    const c = document.querySelector('.wx-canvas');
    if (!c) return null;
    const r = c.getBoundingClientRect();
    const cs = getComputedStyle(c);
    return {
      pos: cs.position,
      top: +r.top.toFixed(1),
      left: +r.left.toFixed(1),
      w: Math.round(r.width),
      h: Math.round(r.height),
      display: cs.display,
      visible: r.width > 0 && r.height > 0 && cs.display !== 'none',
      vw: innerWidth,
      vh: innerHeight,
      scrollY: Math.round(scrollY),
    };
  });
  const ok = m && m.pos === 'fixed' && m.top === 0 && m.left === 0 && m.w === m.vw && m.h === m.vh && m.visible;
  console.log(`${ok ? 'PASS' : 'FAIL'} [${name}]`, JSON.stringify(m));
}

// 截图：滚到作品区时 WX 是否在视口背景里
await p.evaluate((yy) => window.scrollTo(0, yy), positions.works);
await new Promise((r) => setTimeout(r, 600));
await p.screenshot({ path: 'D:/DSH工作目录/wwx-portfolio/.shots/wx-fixed-works.png' });

await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
await new Promise((r) => setTimeout(r, 600));
await p.screenshot({ path: 'D:/DSH工作目录/wwx-portfolio/.shots/wx-fixed-bottom.png' });

await b.close();
