const fs = require('fs');
const t = fs.readFileSync('src/data/works.ts', 'utf8');

// 按 slug 分段
const blocks = t.split(/\n  \{\n    slug: '/).slice(1);
const out = [];
for (const b of blocks) {
  const slug = b.match(/^([a-z]+)'/)?.[1] || '?';
  out.push('===== ' + slug + ' =====');
  // summary.zh
  const sum = b.match(/summary: \{\s*zh: '([^']*)'/s);
  if (sum) out.push('[summary] ' + sum[1]);
  // body.zh 数组
  const bodyMatch = b.match(/zh: \[([\s\S]*?)\],\s*en:/);
  if (bodyMatch) {
    const paras = bodyMatch[1].match(/'([^']*)'/g) || [];
    paras.forEach((p, i) => out.push('[body' + (i+1) + '] ' + p.slice(1, -1)));
  }
}
fs.writeFileSync('copy-body.txt', out.join('\n'), 'utf8');
console.log('written', out.length, 'lines');
