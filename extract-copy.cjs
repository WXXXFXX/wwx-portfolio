const fs = require('fs');
const t = fs.readFileSync('src/data/works.ts', 'utf8');
// 提取所有中文字符串
const re = /['`]([^'`]*[\u4e00-\u9fff][^'`]*)['`]/g;
let m;
const out = [];
while ((m = re.exec(t)) !== null) {
  const s = m[1].trim();
  if (s.length > 4) out.push(s);
}
fs.writeFileSync('copy-review.txt', out.join('\n---\n'), 'utf8');
console.log('strings:', out.length);
