#!/usr/bin/env node
// scripts/score-judges.mjs — 汇总 1–N 份 judge JSON（rubric/JUDGE_PROMPT.md 的输出），对照 key.json 解盲并写入账本
// usage:
//   node scripts/score-judges.mjs --pack evals/packs/pk-xxx --judges evals/judges/pk-xxx-*.json [--ours ours] [--out result.json] [--ledger] [--expect-winner <label>] [--note "..."]
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';

const HERE = path.dirname(url.fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const argv = process.argv.slice(2);
const opt = (k, d = null) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const pack = opt('pack') || argv.find((a, i) => !a.startsWith('--') && !(argv[i - 1] || '').startsWith('--'));
if (!pack) { console.error('usage: node scripts/score-judges.mjs --pack <dir> --judges <file[,file...]> [--ours ours] [--out result.json] [--ledger]'); process.exit(1); }
const keyPath = path.join(path.resolve(pack), 'key.json');
if (!fs.existsSync(keyPath)) { console.error('missing key.json in', pack); process.exit(1); }
const key = JSON.parse(fs.readFileSync(keyPath, 'utf8'));
const oursLabel = opt('ours', 'ours');
const dims = ['style_fidelity', 'concept_wow', 'motion_craft', 'design_typography', 'finish_texture', 'sound_sync', 'technical'];

let judgeArg = opt('judges', '');
let files = [];
if (judgeArg) {
  for (const part of judgeArg.split(',')) {
    const p = path.resolve(part.trim());
    if (fs.existsSync(p) && fs.statSync(p).isDirectory()) {
      for (const f of fs.readdirSync(p)) {
        if (!f.endsWith('.json')) continue;
        const fp = path.join(p, f);
        try { const o = JSON.parse(fs.readFileSync(fp, 'utf8')); if (o.schema === 'taste-judge/v1') files.push(fp); } catch {}
      }
    } else if (fs.existsSync(p)) {
      files.push(p);
    } else {
      console.error('missing judge file:', p); process.exit(1);
    }
  }
}
if (!files.length) { console.error('no judge files. Pass --judges file1.json[,file2.json | dir]'); process.exit(1); }

const validate = (j, f) => {
  const errs = [];
  if (j.schema !== 'taste-judge/v1') errs.push('schema != taste-judge/v1');
  if (!j.judge_model) errs.push('judge_model missing');
  for (const side of ['X', 'Y']) {
    if (!j.scores || !j.scores[side]) { errs.push(`scores.${side} missing`); continue; }
    for (const d of dims) { const v = j.scores[side][d]; if (!Number.isInteger(v) || v < 1 || v > 10) errs.push(`scores.${side}.${d}=${v} not int 1..10`); }
  }
  if (!['X', 'Y', 'tie'].includes(j.more_reference_like)) errs.push('more_reference_like invalid');
  if (!j.issues || !Array.isArray(j.issues.X) || !Array.isArray(j.issues.Y)) errs.push('issues.X/Y missing');
  if (errs.length) { console.error(`invalid judge file ${path.basename(f)}: ${errs.join('; ')}`); process.exit(1); }
};

const sideToLabel = { [key.mapping.X.label]: 'X', [key.mapping.Y.label]: 'Y' }; // label → which side in this pack
const labelOfSide = (k) => key.mapping[k].label;
const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
const r2 = (x) => +x.toFixed(2);

const judges = files.map((f) => { const j = JSON.parse(fs.readFileSync(f, 'utf8')); validate(j, f); return { file: path.basename(f), ...j }; });

const rows = judges.map((j) => {
  const byLabel = {};
  for (const side of ['X', 'Y']) {
    const label = labelOfSide(side);
    byLabel[label] = { side, scores: j.scores[side], mean: mean(dims.map((d) => j.scores[side][d])) };
  }
  const ours = byLabel[oursLabel], ref = Object.entries(byLabel).find(([l]) => l !== oursLabel)?.[1];
  if (!ours || !ref) { console.error(`label "${oursLabel}" not found in pack labels (${Object.keys(byLabel).join(', ')})`); process.exit(1); }
  const refLabel = Object.keys(byLabel).find((l) => l !== oursLabel);
  const winnerSide = j.more_reference_like;
  const winnerLabel = winnerSide === 'tie' ? 'tie' : labelOfSide(winnerSide);
  const delta = {}; dims.forEach((d) => { delta[d] = r2(ours.scores[d] - ref.scores[d]); });
  return { file: j.file, judge_model: j.judge_model, order: j.order, full_watch: j.full_watch, audio_available: j.audio_available, ours_side: ours.side, ref_side: ref.side, scores_ours: ours.scores, scores_ref: ref.scores, mean_ours: r2(ours.mean), mean_ref: r2(ref.mean), delta, delta_mean: r2(ours.mean - ref.mean), winner_label: winnerLabel, more_reference_like: winnerSide, winner_side: winnerSide, confidence: j.confidence, issues_ours: j.issues[ours.side] || [], issues_ref: j.issues[ref.side] || [], evidence_ours: j.evidence?.[ours.side] || '', evidence_ref: j.evidence?.[ref.side] || '', raw_file: j.file };
});

const n = rows.length;
const oursMean = r2(mean(rows.map((r) => r.mean_ours)));
const refMean = r2(mean(rows.map((r) => r.mean_ref)));
const deltaMean = r2(oursMean - refMean);
const dimAvg = {}; dims.forEach((d) => { dimAvg[d] = { ours: r2(mean(rows.map((r) => r.scores_ours[d]))), ref: r2(mean(rows.map((r) => r.scores_ref[d]))), delta: r2(mean(rows.map((r) => r.delta[d]))) }; });
const votes = { [oursLabel]: rows.filter((r) => r.winner_label === oursLabel).length, [Object.keys(sideToLabel).find((l) => l !== oursLabel) || 'ref']: 0, tie: rows.filter((r) => r.winner_label === 'tie').length };
const refLabel = Object.keys(sideToLabel).find((l) => l !== oursLabel) || 'ref';
votes[refLabel] = rows.filter((r) => r.winner_label === refLabel).length;

const noise = 0.4;
const significant = Math.abs(deltaMean) >= noise;
const expect = opt('expect-winner', null);
const winnerMajority = votes[oursLabel] > votes[refLabel] ? oursLabel : votes[refLabel] > votes[oursLabel] ? refLabel : 'tie';
const calibration = expect ? { expect_winner: expect, observed_majority: winnerMajority, pass: winnerMajority === expect } : null;

const failures = [];
for (const r of rows) {
  if (!r.full_watch) failures.push(`${r.file}: full_watch=false`);
  if (r.audio_available === false) failures.push(`${r.file}: audio_available=false (sound_sync treated as 5)`);
}
const result = {
  schema: 'taste-eval-result/v1', generated_at: new Date().toISOString(), pack_id: key.pack_id, pack_dir: path.resolve(pack),
  ours_label: oursLabel, ref_label: refLabel, judge_count: n,
  key_checks: key.checks || null,
  summary: { mean_ours: oursMean, mean_ref: refMean, delta_mean: deltaMean, noise_threshold: noise, significant, winner_votes: votes, winner_majority: winnerMajority, per_dimension: dimAvg },
  calibration, judges: rows, warnings: failures,
  note: n < 2 ? 'Single judge / single order: directional only; repeat with a second independent judge or swapped X/Y pack before acting.' : (significant ? 'Delta beyond noise threshold; confirm with a second pack/round if possible.' : 'Delta within noise (0.4): do not interpret as progress.'),
};
const outPath = path.resolve(opt('out', path.join(path.dirname(path.resolve(pack)), `${key.pack_id}.result.json`)));
fs.writeFileSync(outPath, JSON.stringify(result, null, 2));
if (argv.includes('--ledger')) {
  const ledger = path.join(ROOT, 'evals', 'ledger.jsonl');
  fs.mkdirSync(path.dirname(ledger), { recursive: true });
  const entry = { ts: result.generated_at, pack_id: key.pack_id, ours: oursLabel, ref: refLabel, judge_count: n, judges: rows.map((r) => ({ file: r.file, model: r.judge_model })), mean_ours: oursMean, mean_ref: refMean, delta_mean: deltaMean, significant, winner_votes: votes, per_dimension: dimAvg, calibration, note: opt('note', '') || undefined, result_file: outPath };
  fs.appendFileSync(ledger, JSON.stringify(entry) + '\n');
}
console.log(JSON.stringify({ pack_id: key.pack_id, result: outPath, judges: n, mean_ours: oursMean, mean_ref: refMean, delta_mean: deltaMean, significant, winner_votes: votes, per_dimension: dimAvg, calibration, warnings: failures }, null, 2));
