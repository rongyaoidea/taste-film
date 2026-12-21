#!/usr/bin/env node
// scripts/make-eval-pack.mjs — 生成盲评包（X/Y 随机、去元数据、抽关键帧、联系表、封存 key）
// usage:
//   node scripts/make-eval-pack.mjs --a ours=<ours.mp4> --b ref=<ref.mp4> --out evals/packs/pk-YYYYMMDD-xx [--brief brief.md] [--id name]
//   (也支持位置参数：<a.mp4> <b.mp4> <outDir>)
// 说明：本脚本不知道也不关心哪支是「我方」；A/B 仅是两个标签，X/Y 随机映射写入 key.json（评分前不要给裁判看）。
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import url from 'node:url';

const HERE = path.dirname(url.fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const argv = process.argv.slice(2);
const opt = (k, d = null) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const pos = argv.filter((a, i) => !a.startsWith('--') && !(argv[i - 1] || '').startsWith('--'));
let A = opt('a'), B = opt('b'), out = opt('out');
if (!A || !B) { A = pos[0]; B = pos[1]; out = out || pos[2]; }
if (!A || !B || !out) { console.error('usage: node scripts/make-eval-pack.mjs --a label=file --b label=file --out dir [--brief brief.md] [--id id]'); process.exit(1); }
const parseSide = (s) => { const i = s.indexOf('='); return i > 0 ? { label: s.slice(0, i), file: s.slice(i + 1) } : { label: path.basename(s, path.extname(s)), file: s }; };
const sides = [parseSide(A), parseSide(B)].map((s) => { const abs = path.resolve(s.file); if (!fs.existsSync(abs)) { console.error('missing file:', abs); process.exit(1); } return { ...s, file: abs }; });

const hashFile = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const probe = (p) => JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-print_format', 'json', '-show_entries', 'format=duration,size:stream=codec_type,codec_name,width,height,r_frame_rate', p]).toString());
const info = sides.map((s) => { const pr = probe(s.file); const v = pr.streams.find((x) => x.codec_type === 'video'); const a = pr.streams.find((x) => x.codec_type === 'audio'); return { duration: +pr.format.duration, width: v.width, height: v.height, fps: v.r_frame_rate, has_audio: !!a, sha256: hashFile(s.file) }; });

const dir = path.resolve(out);
fs.mkdirSync(dir, { recursive: true });
const packId = opt('id', path.basename(dir));
// random assignment A→X or B→X
const aFirst = crypto.randomInt(2) === 0;
const map = aFirst ? { X: { side: 'A', ...sides[0], ...info[0] }, Y: { side: 'B', ...sides[1], ...info[1] } } : { X: { side: 'B', ...sides[1], ...info[1] }, Y: { side: 'A', ...sides[0], ...info[0] } };

for (const k of ['X', 'Y']) {
  // 重封装去元数据，避免从封装/编码参数猜出作者
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', map[k].file, '-map', '0:v:0', '-map', '0:a:0?', '-c', 'copy', '-map_metadata', '-1', '-fflags', '+bitexact', path.join(dir, `${k}.mp4`)]);
}
// keyframes + contact strip covering the whole film
const extract = {};
for (const k of ['X', 'Y']) {
  const dur = map[k].duration;
  fs.mkdirSync(path.join(dir, k), { recursive: true });
  const times = []; for (let i = 0; i < 10; i++) times.push(+(( (i + 0.5) / 10) * dur).toFixed(3));
  times.forEach((t, i) => execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(t), '-i', path.join(dir, `${k}.mp4`), '-frames:v', '1', '-vf', 'scale=960:-1', path.join(dir, k, `${String(i + 1).padStart(2, '0')}.png`)]));
  const stripFps = Math.min(3, 30 / dur).toFixed(4);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(dir, `${k}.mp4`), '-vf', `fps=${stripFps},scale=320:-1,tile=6x5`, '-frames:v', '1', '-q:v', '3', path.join(dir, `sheet-${k}.jpg`)]);
  extract[k] = { keyframes_at_s: times, strip_fps: +stripFps, strip_layout: '6x5' };
}
// brief & judge prompt (no mapping inside!)
const brief = opt('brief', null);
if (brief && fs.existsSync(brief)) fs.copyFileSync(brief, path.join(dir, 'brief.md'));
const promptPath = path.join(ROOT, 'rubric', 'JUDGE_PROMPT.md');
if (fs.existsSync(promptPath)) {
  const prompt = fs.readFileSync(promptPath, 'utf8');
  fs.writeFileSync(path.join(dir, 'JUDGE.md'), `<!-- pack_id: ${packId} -->\n\n${prompt}`);
} else {
  fs.writeFileSync(path.join(dir, 'JUDGE.md'), `# Blind judge · pack_id: ${packId}\n\nUse rubric/JUDGE_PROMPT.md (missing at pack build time).\n`);
}
// seal key
const key = {
  schema: 'taste-pack/v1', pack_id: packId, created: new Date().toISOString(),
  sealed: '先评分并提交 judge JSON，再打开这个文件；评分前不得把本文件给裁判。',
  mapping: { X: { side: map.X.side, label: map.X.label, source: path.basename(map.X.file), sha256: map.X.sha256, duration_s: map.X.duration, has_audio: map.X.has_audio }, Y: { side: map.Y.side, label: map.Y.label, source: path.basename(map.Y.file), sha256: map.Y.sha256, duration_s: map.Y.duration, has_audio: map.Y.has_audio } },
  extract,
  checks: { same_duration_within_1s: Math.abs(map.X.duration - map.Y.duration) <= 1.0, both_have_audio: map.X.has_audio && map.Y.has_audio },
};
fs.writeFileSync(path.join(dir, 'key.json'), JSON.stringify(key, null, 2));
console.log(JSON.stringify({ pack_id: packId, dir, sealed: true, x_duration: map.X.duration, y_duration: map.Y.duration, same_duration_within_1s: key.checks.same_duration_within_1s }));
