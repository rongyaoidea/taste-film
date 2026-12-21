#!/usr/bin/env node
// scripts/ppt-autopsy.mjs — 「反 PPT 体检」+ 进程指标（启发式，只作提醒线，不是艺术裁决）
// usage: node scripts/ppt-autopsy.mjs <video> [--palette "#hex,..."] [--json out.json] [--quiet]
//
// 输出：状态密度（每 10 s 构图状态数）、最长静止段、运动能量变化、硬切数量/时刻、
//       音画切点命中率、墨量、色板偏离、响度（如可读）。沿用 lib/qa.mjs 的像素/差分定义，
//       这样历史片子的读数可以互相比较。
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';

const HERE = path.dirname(url.fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const argv = process.argv.slice(2);
const file = argv.find((a, i) => !a.startsWith('--') && !(argv[i - 1] || '').startsWith('--'));
if (!file) { console.error('usage: node scripts/ppt-autopsy.mjs <video> [--palette "#hex,..."] [--json out.json] [--quiet]'); process.exit(1); }
const argVal = (k, d = null) => { const i = argv.indexOf('--' + k); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const quiet = argv.includes('--quiet');
const paletteArg = argVal('palette', '#07090D,#F2E8D2,#F2B544,#E5622B,#6FE3C4');
const PAL = paletteArg.split(',').map((h) => { const n = parseInt(h.replace('#', '').trim(), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; });
if (!fs.existsSync(file)) { console.error('missing file:', file); process.exit(1); }

const W = 192, H = 108, FPS = 10;
const probe = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-print_format', 'json', '-show_entries',
  'format=duration:stream=codec_type,width,height,r_frame_rate,nb_frames,codec_name,sample_rate,channels', file]).toString());
const duration = +probe.format.duration;
const v = probe.streams.find((s) => s.codec_type === 'video');
const a = probe.streams.find((s) => s.codec_type === 'audio');
const fps = (() => { const [x, y] = v.r_frame_rate.split('/').map(Number); return y ? x / y : x; })();

// ---- video raw frames (same 192x108 @10fps as lib/qa.mjs) ----
const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-an', '-vf', `fps=${FPS},scale=${W}:${H}`,
  '-f', 'rawvideo', '-pix_fmt', 'rgb24', 'pipe:1'], { maxBuffer: 1 << 30 });
const n = Math.floor(raw.length / (W * H * 3));
const frames = [];
for (let f = 0; f < n; f++) {
  const off = f * W * H * 3;
  let sr = 0, sg = 0, sb = 0, ink = 0, pal = 0, count = 0;
  let br = 0, bg = 0, bb = 0;
  for (const [x, y] of [[0, 0], [W - 1, 0], [0, H - 1], [W - 1, H - 1]]) {
    const i = off + (y * W + x) * 3; br += raw[i]; bg += raw[i + 1]; bb += raw[i + 2];
  }
  br /= 4; bg /= 4; bb /= 4;
  const hist = new Float64Array(64);
  for (let p = 0; p < W * H; p += 2) {
    const i = off + p * 3;
    const r = raw[i], g = raw[i + 1], b = raw[i + 2];
    sr += r; sg += g; sb += b; count++;
    if (Math.abs(r - br) + Math.abs(g - bg) + Math.abs(b - bb) > 90) ink++;
    let best = 1e9;
    for (const c of PAL) { const d = Math.abs(r - c[0]) + Math.abs(g - c[1]) + Math.abs(b - c[2]); if (d < best) best = d; }
    pal += best;
    hist[((r >> 6) << 4) | ((g >> 6) << 2) | (b >> 6)]++;
  }
  for (let k = 0; k < 64; k++) hist[k] /= count;
  const luma = 0.2126 * sr / count + 0.7152 * sg / count + 0.0722 * sb / count;
  const mx = Math.max(sr, sg, sb) / count, mn = Math.min(sr, sg, sb) / count;
  frames.push({ t: f / FPS, luma, r: sr / count, g: sg / count, b: sb / count, ink: ink / count, pal: pal / count, hist, sat: (mx - mn) / (mx + 1e-6), diff: 0, histDist: 0 });
}
// frame diff (same sampling as lib/qa.mjs)
for (let f = 1; f < n; f++) {
  const a0 = (f - 1) * W * H * 3, b0 = f * W * H * 3;
  let d = 0, c = 0;
  for (let p = 0; p < W * H; p += 8) {
    const i = p * 3;
    d += Math.abs(raw[a0 + i] - raw[b0 + i]) + Math.abs(raw[a0 + i + 1] - raw[b0 + i + 1]) + Math.abs(raw[a0 + i + 2] - raw[b0 + i + 2]);
    c++;
  }
  frames[f].diff = d / (c * 3);
  // 1 - histogram intersection
  let inter = 0; for (let k = 0; k < 64; k++) inter += Math.min(frames[f].hist[k], frames[f - 1].hist[k]);
  frames[f].histDist = 1 - inter;
}

const r3 = (x) => +x.toFixed(3), r2 = (x) => +x.toFixed(2);
const mean = (arr) => arr.reduce((s, x) => s + x, 0) / (arr.length || 1);
const std = (arr) => { const m = mean(arr); return Math.sqrt(mean(arr.map((x) => (x - m) ** 2))); };
const pct = (arr, q) => { const s = [...arr].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(q * s.length))] || 0; };

// ---- still spans: a "dead" span is near-zero motion (diff < 0.22 on the lib/qa.mjs diff scale).
// Designed holds with micro-motion stay above this line; true freezes (old PPT slides) fall below it.
const STILL_DIFF = 0.22;
const still = [];
{ let run = null; for (const f of frames) { if (f.diff < STILL_DIFF) { if (!run) run = { start: f.t, end: f.t }; else run.end = f.t; } else if (run) { if (run.end - run.start >= 0.3) still.push({ start: r2(run.start), end: r2(run.end), dur: r2(run.end - run.start) }); run = null; } }
  if (run && run.end - run.start >= 0.3) still.push({ start: r2(run.start), end: r2(run.end), dur: r2(run.end - run.start) }); }

// ---- hard cuts (same rule as lib/qa.mjs: diff > 22) ----
const cuts = [];
for (let f = 2; f < n; f++) if (frames[f].diff > 22 && frames[f].diff >= frames[f - 1].diff && frames[f].diff >= (frames[f + 1]?.diff ?? 0)) cuts.push(frames[f].t);
// ---- composition states: anchor-drift segmentation ----
// A new state begins when the picture has drifted far from the anchor frame of the current state
// (mean abs RGB diff over 1/8-sampled pixels > STATE_DRIFT) for two consecutive samples; this catches
// text/layout changes on a static background that histogram/cut detection misses.
const STATE_DRIFT = 16, MIN_STATE = 0.45;
const fdist = (fa, fb) => {
  const a0 = fa * W * H * 3, b0 = fb * W * H * 3; let d = 0, c = 0;
  for (let p = 0; p < W * H; p += 8) {
    const i = p * 3;
    d += Math.abs(raw[a0 + i] - raw[b0 + i]) + Math.abs(raw[a0 + i + 1] - raw[b0 + i + 1]) + Math.abs(raw[a0 + i + 2] - raw[b0 + i + 2]);
    c++;
  }
  return d / (c * 3);
};
const rawBound = [];
{
  let anchor = 0, firstOver = -1;
  for (let f = 1; f < n; f++) {
    const d = fdist(f, anchor);
    if (d > STATE_DRIFT) {
      if (firstOver < 0) firstOver = f;
      if ((f - anchor) / FPS >= MIN_STATE) {
        rawBound.push(firstOver); anchor = firstOver; firstOver = -1;
      }
    } else firstOver = -1;
  }
}
rawBound.push(n);
const segs = [];
{
  // merge boundaries closer than MIN_STATE to the previous kept boundary
  const kept = [0];
  for (const b of rawBound) {
    if (b >= n) break;
    if ((b - kept[kept.length - 1]) / FPS >= MIN_STATE) kept.push(b);
  }
  kept.push(n);
  for (let i = 0; i < kept.length - 1; i++) {
    const d = (kept[i + 1] - kept[i]) / FPS;
    if (d >= MIN_STATE) segs.push({ start: r2(kept[i] / FPS), end: r2(kept[i + 1] / FPS), dur: r2(d) });
  }
}
const states = segs.filter((s) => s.dur >= 0.6);
const stateDensity = states.length / (duration / 10);

// ---- motion energy per 0.5 s block ----
const blockDur = 0.5, blocks = [];
for (let t = 0; t < duration; t += blockDur) {
  const vals = frames.filter((f) => f.t >= t && f.t < t + blockDur).map((f) => f.diff);
  if (vals.length) blocks.push(mean(vals));
}
const bMean = mean(blocks), bStd = std(blocks), motionCV = bMean > 0 ? bStd / bMean : 0;
const motionPeak = Math.max(...blocks), motionP10 = pct(blocks, 0.10), motionDynamic = motionP10 > 0.02 ? motionPeak / motionP10 : 0;

// ---- audio analysis ----
let audio = null;
if (a) {
  const SR = 16000, hop = 160; // 10 ms
  const pcm = execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-vn', '-ac', '1', '-ar', String(SR), '-f', 's16le', 'pipe:1'], { maxBuffer: 1 << 30 });
  const N = Math.floor(pcm.length / 2); const env = new Float64Array(Math.floor(N / hop));
  for (let i = 0; i < env.length; i++) { let s = 0; for (let j = 0; j < hop; j++) { const x = pcm.readInt16LE((i * hop + j) * 2) / 32768; s += x * x; } env[i] = Math.sqrt(s / hop); }
  const flux = new Float64Array(env.length);
  for (let i = 1; i < env.length; i++) flux[i] = Math.max(0, env[i] - env[i - 1]);
  // adaptive local mean (0.5 s = 50 frames)
  const onsets = [];
  const win = 25, thrK = 1.8;
  const localArr = []; for (let i = 0; i < flux.length; i++) { let s = 0, c = 0; for (let j = Math.max(1, i - win); j <= Math.min(flux.length - 1, i + win); j++) { s += flux[j]; c++; } localArr.push(s / c); }
  for (let i = 3; i < flux.length - 3; i++) {
    const th = localArr[i] * thrK + 0.0008;
    if (flux[i] > th && flux[i] >= flux[i - 1] && flux[i] >= flux[i + 1]) {
      const t = i * hop / SR;
      if (!onsets.length || t - onsets[onsets.length - 1] >= 0.16) onsets.push(t);
    }
  }
  // RMS per 0.5 s (dBFS)
  const rmsBlocks = [];
  const blockSamples = SR * blockDur;
  for (let t = 0; t < duration; t += blockDur) { const a0 = Math.floor(t * SR), b0 = Math.min(N, a0 + blockSamples); let s = 0; for (let j = a0; j < b0; j++) { const x = pcm.readInt16LE(j * 2) / 32768; s += x * x; } rmsBlocks.push(20 * Math.log10(Math.sqrt(s / Math.max(1, b0 - a0)) + 1e-9)); }
  const cutMatch = cuts.map((ct) => { const near = onsets.reduce((best, o) => Math.abs(o - ct) < Math.abs(best - ct) ? o : best, 1e9); return { cut: r2(ct), nearestOnset: near > 1e8 ? null : r2(near), delta: near > 1e8 ? null : r2(near - ct), hit: near <= 1e8 && Math.abs(near - ct) <= 0.13 }; });
  const hitCount = cutMatch.filter((c) => c.hit).length;
  audio = {
    onsets_detected: onsets.length,
    cut_sync: { cuts: cuts.length, matched: hitCount, rate: cuts.length ? r3(hitCount / cuts.length) : null, tolerance_s: 0.13, detail: cutMatch },
    rms_db_0p5s: { min: r2(Math.min(...rmsBlocks)), max: r2(Math.max(...rmsBlocks)), std: r2(std(rmsBlocks)), blocks: rmsBlocks.map(r2) },
  };
}

// ---- loudness (optional, reuse ffmpeg ebur128 if audio) ----
let loud = null;
if (a) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-filter_complex', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8', maxBuffer: 1 << 28 });
  const tail = (r.stderr || '').slice(-3500);
  const mi = tail.match(/I:\s*(-?[\d.]+)\s*LUFS/), mt = tail.match(/Peak:\s*(-?[\d.]+)\s*dBFS/), ml = tail.match(/LRA:\s*(-?[\d.]+)\s*LU/);
  loud = { integrated_lufs: mi ? +mi[1] : null, true_peak_dbfs: mt ? +mt[1] : null, lra_lu: ml ? +ml[1] : null };
}

// ---- aggregate + flags ----
const inkMean = mean(frames.map((f) => f.ink)), palMean = mean(frames.map((f) => f.pal));
const blackFrames = frames.filter((f) => f.luma < 6).length;
const longestStill = still.length ? Math.max(...still.map((s) => s.dur)) : 0;
const flags = [];
if (stateDensity < 3.5) flags.push({ code: 'LOW_STATE_DENSITY', detail: `${r2(stateDensity)}/10s < 3.5`, rule: 'INV-13/14' });
if (longestStill > 0.8) flags.push({ code: 'LONG_STILL_SPAN', detail: `${longestStill}s > 0.8s (若为设计内定格/微动请人工确认)`, rule: 'INV-04/12' });
if (motionCV < 0.35) flags.push({ code: 'EVEN_MOTION', detail: `CV ${r2(motionCV)} < 0.35`, rule: 'INV-04' });
if (audio && audio.cut_sync.cuts >= 3 && audio.cut_sync.rate < 0.6) flags.push({ code: 'WEAK_CUT_SYNC', detail: `${Math.round(audio.cut_sync.rate * 100)}% cuts hit an onset`, rule: 'INV-10' });
if (inkMean < 0.08 || inkMean > 0.55) flags.push({ code: 'INK_OUT_OF_RANGE', detail: `${(inkMean * 100).toFixed(1)}% outside 8–55%`, rule: 'gate' });
if (palMean >= 45) flags.push({ code: 'PALETTE_DRIFT', detail: `mean dist ${palMean.toFixed(1)} >= 45`, rule: 'INV-08' });
if (blackFrames > 0) flags.push({ code: 'BLACK_FRAME', detail: `${blackFrames} sampled black frames`, rule: 'gate' });
if (states.length && Math.max(...states.map((s) => s.dur)) / duration > 0.6) flags.push({ code: 'DOMINANT_LAYOUT', detail: `single state holds ${(Math.max(...states.map((s) => s.dur)) / duration * 100).toFixed(0)}% of film`, rule: 'INV-13' });

const report = {
  schema: 'taste-autopsy/v1', file: path.resolve(file), duration_s: r2(duration), fps, video: { w: v.width, h: v.height, codec: v.codec_name }, audio: a ? { codec: a.codec_name, sample_rate: a.sample_rate, channels: a.channels } : null,
  palette_checked: PAL.map((c) => '#' + c.map((x) => x.toString(16).padStart(2, '0')).join('')),
  metrics: {
    sampled_frames: n, states: states.length, state_density_per_10s: r2(stateDensity), state_segments: states, hard_cuts: cuts.length, hard_cut_times: cuts.map(r2),
    still_spans: still, longest_still_s: longestStill,
    motion: { block_s: blockDur, mean_diff: r2(bMean), std_diff: r2(bStd), cv: r2(motionCV), peak: r2(motionPeak), p10: r2(motionP10), peak_over_p10: r2(motionDynamic) },
    ink_mean: r3(inkMean), ink_p10: r3(pct(frames.map((f) => f.ink), 0.1)), ink_p90: r3(pct(frames.map((f) => f.ink), 0.9)),
    palette_mean_dist: r2(palMean), black_frames_sampled: blackFrames,
    loudness: loud, audio,
  },
  flags,
  note: 'Heuristic process indicators; thresholds are reminder lines, not an art verdict. Always look at frames to interpret flags.',
};
report.metrics.hard_cut_times = cuts.map(r2);
const outArg = argVal('json', path.join(ROOT, 'out', 'autopsy', path.basename(file).replace(/\.[^.]+$/, '') + '.json'));
fs.mkdirSync(path.dirname(outArg), { recursive: true });
fs.writeFileSync(outArg, JSON.stringify(report, null, 2));

if (!quiet) {
  const m = report.metrics;
  console.log(`\n== ${path.basename(file)}  (${report.duration_s}s, ${v.width}x${v.height}@${fps}) ==`);
  console.log(`states: ${m.states} (${m.state_density_per_10s}/10s) | hard cuts: ${m.hard_cuts} | longest still: ${m.longest_still_s}s`);
  console.log(`motion: mean ${m.motion.mean_diff} cv ${m.motion.cv} peak ${m.motion.peak} p10 ${m.motion.p10} peak/p10 ${m.motion.peak_over_p10}`);
  console.log(`ink: ${(m.ink_mean * 100).toFixed(1)}% (p10 ${(m.ink_p10 * 100).toFixed(1)} / p90 ${(m.ink_p90 * 100).toFixed(1)}) | palette dist mean ${m.palette_mean_dist}`);
  if (m.audio) console.log(`audio: onsets ${m.audio.onsets_detected} | cut-sync ${m.audio.cut_sync.matched}/${m.audio.cut_sync.cuts} (${m.audio.cut_sync.rate ?? 'n/a'}) | rms ${m.audio.rms_db_0p5s.min}..${m.audio.rms_db_0p5s.max} dBFS`);
  if (m.loudness) console.log(`loudness: ${m.loudness.integrated_lufs} LUFS / TP ${m.loudness.true_peak_dbfs} dBFS / LRA ${m.loudness.lra_lu} LU`);
  console.log(`flags: ${flags.length ? flags.map((f) => f.code + ' (' + f.detail + ')').join(' ; ') : 'none'}`);
  console.log(`json → ${outArg}`);
}
