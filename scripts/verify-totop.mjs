import puppeteer from 'puppeteer-core';

const URL = 'http://127.0.0.1:4321';
const b = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  args: ['--no-sandbox'],
});

const results = [];
const log = (ok, name, data) => {
  results.push(ok);
  console.log(`${ok ? 'PASS' : 'FAIL'} [${name}]`, JSON.stringify(data));
};

// ---------- 桌面 1440×900 ----------
{
  const p = await b.newPage();
  await p.setViewport({ width: 1440, height: 900 });
  await p.goto(URL, { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1000));

  const probe = () =>
    p.evaluate(() => {
      const btn = document.querySelector('[data-totop]');
      if (!btn) return null;
      const r = btn.getBoundingClientRect();
      const cs = getComputedStyle(btn);
      const bar = btn.querySelector('.totop__bar');
      return {
        on: btn.classList.contains('is-on'),
        opacity: +(+cs.opacity).toFixed(2),
        visibility: cs.visibility,
        pos: cs.position,
        w: Math.round(r.width),
        h: Math.round(r.height),
        right: Math.round(innerWidth - r.right),
        bottom: Math.round(innerHeight - r.bottom),
        scrollY: Math.round(scrollY),
        progress: +getComputedStyle(document.documentElement)
          .getPropertyValue('--progress')
          .trim(),
        // computed 值可能是 "calc(78.8111px)" / "0%"，取出数字即可
        dashoffset: bar
          ? (getComputedStyle(bar).strokeDashoffset.match(/-?[\d.]+/) || [NaN])[0]
          : null,
      };
    });

  // 1) 首屏：必须隐藏
  const top = await probe();
  log(top && !top.on && top.visibility === 'hidden', '首屏隐藏', top);

  // 2) 滚到 0.8 屏以下：必须出现
  await p.evaluate(() => window.scrollTo(0, innerHeight * 1.2));
  await new Promise((r) => setTimeout(r, 700));
  const mid = await probe();
  log(
    mid && mid.on && mid.visibility === 'visible' && mid.opacity > 0.9,
    '滚过首屏出现',
    mid
  );

  // 3) 尺寸 / 位置
  log(
    mid && mid.pos === 'fixed' && mid.w >= 44 && mid.h >= 44 && mid.right >= 8 && mid.bottom >= 8,
    '固定定位 + 尺寸 + 边距',
    { pos: mid?.pos, w: mid?.w, h: mid?.h, right: mid?.right, bottom: mid?.bottom }
  );

  // 4) 进度弧随滚动变化
  await p.evaluate(() => window.scrollTo(0, innerHeight * 3));
  await new Promise((r) => setTimeout(r, 600));
  const deep = await probe();
  const arcOk =
    mid && deep && Number(deep.progress) > Number(mid.progress) &&
    parseFloat(deep.dashoffset) < parseFloat(mid.dashoffset);
  log(arcOk, '进度弧随滚动增长', {
    midProgress: mid?.progress,
    midOffset: mid?.dashoffset,
    deepProgress: deep?.progress,
    deepOffset: deep?.dashoffset,
  });

  // 5) 滚到底：仍然可见，且不遮挡页脚里的邮件与版权行
  await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await new Promise((r) => setTimeout(r, 700));
  const foot = await probe();
  const overlap = await p.evaluate(() => {
    const btn = document.querySelector('[data-totop]').getBoundingClientRect();
    const hit = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const inter =
        r.left < btn.right && r.right > btn.left && r.top < btn.bottom && r.bottom > btn.top;
      return { sel, overlaps: inter };
    };
    return [hit('.foot__mail'), hit('.foot__bottom'), hit('.foot__title')];
  });
  log(
    foot && foot.on && foot.visibility === 'visible' && overlap.every((o) => o && !o.overlaps),
    '底部可见且不遮挡页脚',
    { on: foot?.on, overlap }
  );

  await p.screenshot({ path: 'D:/DSH工作目录/wwx-portfolio/.shots/totop-foot.png' });

  // 6) 点击回到顶部（先滚到中段再点）
  await p.evaluate(() => window.scrollTo(0, innerHeight * 2));
  await new Promise((r) => setTimeout(r, 600));
  const before = await probe();
  await p.click('[data-totop]');
  await new Promise((r) => setTimeout(r, 1800));
  const after = await probe();
  log(after && after.scrollY === 0 && !after.on, '点击回到顶部', {
    before: before?.scrollY,
    after: after?.scrollY,
    onAfter: after?.on,
  });

  // 7) hover：只变色 + 箭头上移
  await p.evaluate(() => window.scrollTo(0, innerHeight * 1.5));
  await new Promise((r) => setTimeout(r, 600));
  await p.hover('[data-totop]');
  await new Promise((r) => setTimeout(r, 500));
  const hov = await p.evaluate(() => {
    const btn = document.querySelector('[data-totop]');
    const arrow = btn.querySelector('.totop__arrow');
    return {
      color: getComputedStyle(btn).color,
      arrowTransform: getComputedStyle(arrow).transform,
    };
  });
  log(
    hov.color === 'rgb(57, 100, 254)' && hov.arrowTransform !== 'none',
    'hover 变蓝 + 箭头上移',
    hov
  );
  await p.screenshot({ path: 'D:/DSH工作目录/wwx-portfolio/.shots/totop-hover.png' });

  // 8) 不遮挡：按钮区域不与页脚邮件重叠（回到中段截图人工看）
  await p.mouse.move(10, 10);
  await new Promise((r) => setTimeout(r, 400));
  await p.screenshot({ path: 'D:/DSH工作目录/wwx-portfolio/.shots/totop-mid.png' });

  await p.close();
}

// ---------- 移动端 390×844 ----------
{
  const p = await b.newPage();
  await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await p.goto(URL, { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1000));
  await p.evaluate(() => window.scrollTo(0, innerHeight * 1.5));
  await new Promise((r) => setTimeout(r, 700));
  const m = await p.evaluate(() => {
    const btn = document.querySelector('[data-totop]');
    const r = btn.getBoundingClientRect();
    const cs = getComputedStyle(btn);
    return {
      on: btn.classList.contains('is-on'),
      w: Math.round(r.width),
      h: Math.round(r.height),
      right: Math.round(innerWidth - r.right),
      bottom: Math.round(innerHeight - r.bottom),
      vw: innerWidth,
    };
  });
  log(m.on && m.w >= 44 && m.h >= 44 && m.right >= 8, '移动端尺寸 ≥44px', m);
  await p.screenshot({ path: 'D:/DSH工作目录/wwx-portfolio/.shots/totop-mobile.png' });
  await p.close();
}

// ---------- 详情页也有 ----------
{
  const p = await b.newPage();
  await p.setViewport({ width: 1440, height: 900 });
  await p.goto(URL + '/works/ka', { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 900));
  await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight * 0.5));
  await new Promise((r) => setTimeout(r, 700));
  const m = await p.evaluate(() => {
    const btn = document.querySelector('[data-totop]');
    return btn ? { on: btn.classList.contains('is-on') } : null;
  });
  log(m && m.on, '详情页出现', m);
  await p.close();
}

// ---------- reduced motion ----------
{
  const p = await b.newPage();
  await p.setViewport({ width: 1440, height: 900 });
  await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await p.goto(URL, { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 900));
  await p.evaluate(() => window.scrollTo(0, innerHeight * 2));
  await new Promise((r) => setTimeout(r, 500));
  const before = await p.evaluate(() => Math.round(scrollY));
  await p.click('[data-totop]');
  await new Promise((r) => setTimeout(r, 300));
  const after = await p.evaluate(() => Math.round(scrollY));
  log(before > 0 && after === 0, 'reduced-motion 瞬时回顶', { before, after });
  await p.close();
}

await b.close();
console.log('\n---');
console.log(results.every(Boolean) ? 'ALL PASS' : 'HAS FAIL', `${results.filter(Boolean).length}/${results.length}`);
