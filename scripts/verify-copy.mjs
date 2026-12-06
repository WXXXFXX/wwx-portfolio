// 验收脚本：7 条卡片文案 —— 字数 / 禁用词 / 数字来源 / 是否两段式
// 用法：node scripts/verify-copy.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = fs.readFileSync(path.join(ROOT, 'src/data/works.ts'), 'utf8');

const BANNED = ['观众', '刻意', '模糊', '怀疑', '情绪', '节奏', '呼吸', '重量', '边界', '交错', '缝合', '溶解', '对称', '递进'];
const MIN = 14;
const MAX = 20;

// 按 slug 切块，只保留带 summary 的作品（排除 aeWorks）
const marks = [...src.matchAll(/slug: '([a-z0-9-]+)'/g)].map((m) => ({ slug: m[1], at: m.index }));
const works = [];
for (let i = 0; i < marks.length; i++) {
  const text = src.slice(marks[i].at, i + 1 < marks.length ? marks[i + 1].at : src.length);
  if (!/summary:\s*\{/.test(text)) continue;
  works.push({
    slug: marks[i].slug,
    footage: (text.match(/footage: '([^']*)'/) || [])[1] ?? '',
    zh: (text.match(/summary:\s*\{\s*zh: '([^']*)'/) || [])[1] ?? '',
    en: (text.match(/summary:\s*\{\s*zh: '[^']*',\s*en: '([^']*)'/) || [])[1] ?? '',
  });
}

const cjkCount = (s) => (s.match(/[\u4e00-\u9fff]/g) || []).length;
const totalCount = (s) => [...s].length;

let failed = 0;
console.log('slug        汉字  总字符  数字(需在 footage 内)        禁用词  两段式  文案');
for (const w of works) {
  const cjk = cjkCount(w.zh);
  const total = totalCount(w.zh);
  const nums = [...new Set((w.zh.match(/\d+/g) || []))];
  const numsOk = nums.every((n) => w.footage.includes(n));
  const banned = BANNED.filter((b) => w.zh.includes(b));
  // 两段式：句中出现逗号 / 破折号 / 分号 / 句号（句末句号除外）
  const twoPart = /[，、；—]|。(?=.)/.test(w.zh);
  const lenOk = cjk >= MIN && cjk <= MAX;

  if (!lenOk || !numsOk || banned.length || twoPart || !w.en) failed++;

  console.log(
    `${w.slug.padEnd(11)} ${String(cjk).padEnd(5)} ${String(total).padEnd(7)} ${(nums.join(',') || '-').padEnd(28)} ${(banned.join(',') || '无').padEnd(7)} ${(twoPart ? '是' : '否').padEnd(7)} ${w.zh}`,
  );
  console.log(`${''.padEnd(11)} footage: ${w.footage}`);
  console.log(`${''.padEnd(11)} en: ${w.en}`);
  console.log(
    `${''.padEnd(11)} ${lenOk ? 'PASS' : 'FAIL'} 字数 ${cjk}（${MIN}–${MAX} 汉字）  ${numsOk ? 'PASS' : 'FAIL'} 数字来源  ${banned.length ? 'FAIL 禁用词' : 'PASS 禁用词'}  ${twoPart ? 'FAIL 两段式' : 'PASS 单句'}  ${w.en ? 'PASS en' : 'FAIL en'}`,
  );
}

console.log(`\n共 ${works.length} 条；${failed === 0 ? '全部通过' : failed + ' 条未通过'}`);
process.exit(failed === 0 ? 0 : 1);
