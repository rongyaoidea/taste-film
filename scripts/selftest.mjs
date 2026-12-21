#!/usr/bin/env node
// scripts/selftest.mjs — 无外部依赖的工具自测（CI 用）：用合成夹具验证 score-judges 的解盲/聚合/噪声线/校准判定。
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import url from 'node:url';

const HERE = path.dirname(url.fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'taste-selftest-')), 'result.json');
const r = spawnSync(process.execPath, [path.join(HERE, 'score-judges.mjs'), '--pack', path.join(ROOT, 'evals', 'selftest', 'pack-fixture'), '--judges', path.join(ROOT, 'evals', 'selftest', 'fixtures'), '--ours', 'ours', '--expect-winner', 'ref', '--out', out], { encoding: 'utf8' });
if (r.status !== 0) { console.error(r.stdout, r.stderr); process.exit(1); }
const res = JSON.parse(fs.readFileSync(out, 'utf8'));
fs.rmSync(path.dirname(out), { recursive: true, force: true });
const checks = [
  ['judge_count == 2', res.judge_count === 2],
  ['mean_ours == 6.79', res.summary.mean_ours === 6.79],
  ['mean_ref == 7', res.summary.mean_ref === 7],
  ['delta == -0.21', res.summary.delta_mean === -0.21],
  ['delta within noise (not significant)', res.summary.significant === false],
  ['ref wins 2 votes', res.summary.winner_votes.ref === 2 && res.summary.winner_votes.ours === 0],
  ['calibration pass', res.calibration && res.calibration.pass === true],
  ['concept_wow delta == -1', res.summary.per_dimension.concept_wow.delta === -1],
  ['typography delta == +1', res.summary.per_dimension.design_typography.delta === 1],
];
let ok = true;
for (const [name, pass] of checks) { console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}`); if (!pass) ok = false; }
if (!ok) process.exit(1);
console.log('selftest ok (synthetic fixtures only; not a real judge run)');
