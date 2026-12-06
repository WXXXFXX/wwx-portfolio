// 抽候选封面帧：按给定时间点列表抽帧，拼成带时间码的联系表
// 用法：node scripts/cover-candidates.mjs <slug> <t1,t2,...> [cols]
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const slug = process.argv[2];
const times = process.argv[3].split(',').map(Number);
const cols = Number(process.argv[4] || 6);

mkdirSync('.shots/cand', { recursive: true });

const W = 300;
// drawtext 的 fontfile 里冒号是选项分隔符，必须用单引号整段包住（反斜杠转义在 ffmpeg 9 无效）
const FONT = "'C\\:/Windows/Fonts/arialbd.ttf'";
const files = [];
times.forEach((t, i) => {
  const out = `.shots/cand/${slug}-${String(i).padStart(3, '0')}.jpg`;
  execFileSync('ffmpeg', [
    '-v', 'error', '-y', '-ss', String(t),
    '-i', `public/media/${slug}-1080.mp4`,
    '-frames:v', '1',
    '-vf', `scale=${W}:-2,drawtext=fontfile=${FONT}:text='${t.toFixed(1)}s':x=6:y=6:fontsize=20:fontcolor=yellow:box=1:boxcolor=black@0.7:boxborderw=4`,
    out,
  ]);
  files.push(out);
});

const rows = Math.ceil(files.length / cols);
const args = ['-v', 'error', '-y'];
files.forEach((f) => args.push('-i', f));
args.push('-filter_complex', `${files.map((_, i) => `[${i}]`).join('')}xstack=inputs=${files.length}:layout=${files
  .map((_, i) => `${(i % cols) * (W + 4)}_${Math.floor(i / cols) * 172}`)
  .join('|')}:fill=white`, `.shots/cand/${slug}-sheet.png`);

execFileSync('ffmpeg', args);
console.log(`${slug}: ${files.length} frames -> .shots/cand/${slug}-sheet.png (${cols} cols x ${rows} rows)`);
