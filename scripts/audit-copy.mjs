// 独立验收文案：不复用豆包的 verify-copy.mjs
import { readFileSync } from 'node:fs';

const src = readFileSync('src/data/works.ts', 'utf8');

const BANNED = ['观众', '刻意', '模糊', '怀疑', '情绪', '节奏', '呼吸', '重量', '边界',
  '交错', '缝合', '溶解', '对称', '递进'];

const re = /slug: '([a-z]+)'[\s\S]*?footage: '([^']+)'[\s\S]*?summary: \{\s*zh: '([^']+)',\s*en: '([^']+)'/g;
const items = [...src.matchAll(re)].map((m) => ({
  slug: m[1], footage: m[2], zh: m[3], en: m[4],
}));

console.log(`解析到 ${items.length} 条\n`);
const checks = [];

for (const it of items) {
  // 字数：汉字 + 数字串 + 英文词各算 1 个「字」，标点不计
  const hanzi = (it.zh.match(/[\u4e00-\u9fff]/g) || []).length;
  const numRuns = (it.zh.match(/\d+/g) || []).length;
  const latin = (it.zh.match(/[A-Za-z]+/g) || []).length;
  const chars = hanzi + numRuns + latin;
  const raw = [...it.zh].length;

  const hit = BANNED.filter((w) => it.zh.includes(w));
  const inRange = chars >= 14 && chars <= 20;

  // 数字溯源：summary 里出现的每个数字，必须能在 footage 里找到
  const nums = [...new Set((it.zh.match(/\d+/g) || []))];
  const unsourced = nums.filter((n) => !it.footage.includes(n));

  // 中文里的时长与 footage 里的成片时长是否一致
  console.log(`--- ${it.slug}`);
  console.log(`  zh: ${it.zh}`);
  console.log(`  en: ${it.en}`);
  console.log(`  字数 ${chars}（汉字${hanzi} 数字串${numRuns} 英文${latin}）原始长度 ${raw} → ${inRange ? 'OK' : '!! 越界(14-20)'}`);
  console.log(`  footage: ${it.footage}`);
  console.log(`  数字 [${nums.join(', ')}] → ${unsourced.length ? '!! 无出处: ' + unsourced.join(',') : '全部有出处'}`);
  if (hit.length) console.log(`  !! 命中禁用词: ${hit.join(', ')}`);

  checks.push([`${it.slug} 字数 14-20（${chars}）`, inRange]);
  checks.push([`${it.slug} 无禁用词`, hit.length === 0]);
  checks.push([`${it.slug} 数字全部有出处`, unsourced.length === 0]);
}

console.log('\n===== 断言 =====');
checks.forEach(([n, ok]) => console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}`));
console.log(`\n${checks.every((c) => c[1]) ? 'ALL PASS' : 'HAS FAIL'}  ${checks.filter((c) => c[1]).length}/${checks.length}`);
