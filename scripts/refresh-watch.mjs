#!/usr/bin/env node
// scripts/refresh-watch.mjs — 监视「会过期的夹具」：上游参考仓库、本地锚点、裁判槽位校准日期。
// usage: node scripts/refresh-watch.mjs [--no-network] [--json out.json]
// 只读，不自动改规格/不拉代码；输出更新提示，由人决定是否入池与重校准。
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import url from 'node:url';

const HERE = path.dirname(url.fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const argv = process.argv.slice(2);
const noNet = argv.includes('--no-network');
const opt = (k, d = null) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const regFile = fs.existsSync(path.join(ROOT, 'anchors', 'registry.json')) ? 'registry.json' : 'registry.example.json';
const reg = JSON.parse(fs.readFileSync(path.join(ROOT, 'anchors', regFile), 'utf8'));
const judges = JSON.parse(fs.readFileSync(path.join(ROOT, 'rubric', 'judges.json'), 'utf8'));
const skillsRoot = path.join(process.env.USERPROFILE || process.env.HOME || '', '.config', 'opencode', 'skills');
const today = new Date();
const ageDays = (d) => d ? Math.floor((today - new Date(d)) / 86400000) : null;

const report = { schema: 'taste-refresh/v1', checked_at: today.toISOString(), registry: 'anchors/' + regFile, sources: [], anchors: [], judges: [] };

for (const s of reg.watch_sources) {
  const local = path.join(skillsRoot, s.id);
  const item = { id: s.id, repo: s.repo, local_exists: fs.existsSync(local), local_head: null, remote_head: null, status: 'unknown' };
  if (item.local_exists) {
    const h = spawnSync('git', ['-C', local, 'rev-parse', 'HEAD'], { encoding: 'utf8', timeout: 8000 });
    if (h.status === 0) item.local_head = h.stdout.trim();
    else item.status = 'not-git (manual watch: check folder mtime / README changelog)';
    if (h.status === 0 && !noNet && s.repo) {
      const r = spawnSync('git', ['ls-remote', '--heads', s.repo, 'HEAD'], { encoding: 'utf8', timeout: 20000 });
      if (r.status === 0 && r.stdout.trim()) {
        item.remote_head = r.stdout.trim().split(/\s+/)[0];
        item.status = item.remote_head === item.local_head ? 'up-to-date' : 'UPDATE_AVAILABLE';
      } else item.status = 'remote-check-failed (offline or repo moved)';
    }
  } else item.status = 'local-missing';
  if (item.status === 'unknown' && noNet) item.status = 'local-only (network skipped)';
  report.sources.push(item);
}

for (const a of reg.anchors) {
  const p = a.path;
  const item = { id: a.id, role: a.role, label: a.label, path: p || null, path_exists: p ? fs.existsSync(p) : null, sha_ok: null, status: 'ok' };
  if (!p) item.status = 'template (no local path; copy registry.example.json → registry.json and fill paths)';
  else if (item.path_exists) {
    const sha = crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex').slice(0, 24);
    item.sha_ok = sha === a.sha256_24;
    if (!item.sha_ok) item.status = 'SHA_CHANGED (file replaced or modified)';
  } else item.status = 'MISSING';
  report.anchors.push(item);
}
const expired = reg.valid_until && new Date(reg.valid_until) < today;
report.anchors_valid_until = reg.valid_until;
report.anchors_expired = !!expired;

for (const j of judges.slots) {
  report.judges.push({ slot: j.slot, role: j.role, status: j.status, last_used: j.last_used || null, last_calibrated: j.last_calibrated || null, days_since_calibration: ageDays(j.last_calibrated), needs_calibration: j.role === 'blind_judge' && (!j.last_calibrated || ageDays(j.last_calibrated) > judges.calibration_cadence_days) });
}

const outPath = path.resolve(opt('json', path.join(ROOT, 'evals', `refresh-${today.toISOString().slice(0, 10)}.json`)));
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(report, null, 2));

console.log('== watch sources ==');
for (const s of report.sources) console.log(`  ${s.id.padEnd(26)} ${s.status}${s.remote_head && s.local_head && s.remote_head !== s.local_head ? `  local ${s.local_head.slice(0, 7)} → remote ${s.remote_head.slice(0, 7)}` : ''}`);
console.log(`== anchors (valid_until ${reg.valid_until}${expired ? ', EXPIRED' : ''}) ==`);
for (const a of report.anchors) console.log(`  ${a.id.padEnd(3)} ${a.role.padEnd(18)} ${a.status}`);
console.log('== judges ==');
for (const j of report.judges) console.log(`  ${j.slot.padEnd(10)} ${j.status}${j.needs_calibration ? ' (needs calibration)' : ''}${j.days_since_calibration !== null ? ` · ${j.days_since_calibration}d since calibration` : ''}`);
console.log('report →', outPath);
