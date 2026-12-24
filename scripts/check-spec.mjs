#!/usr/bin/env node
// scripts/check-spec.mjs — 规格一致性自检：版本、规则 ID、反例、引擎卡、rubric 文件
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';

const HERE = path.dirname(url.fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const errors = [], warnings = [], info = {};
const rd = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(ROOT, p));

const version = rd('spec/VERSION').trim();
const rules = JSON.parse(rd('spec/rules.json'));
const taste = rd('TASTE.md');
const anti = rd('spec/ANTIPATTERNS.md');
info.version = version; info.rules = rules.rules.length; info.antipatterns = rules.antipatterns.length;

if (rules.spec !== version) errors.push(`spec/VERSION (${version}) != rules.json spec (${rules.spec})`);
if (rules.rules.length > rules.limits.core_rules_max) errors.push(`rules ${rules.rules.length} > cap ${rules.limits.core_rules_max}`);
if (rules.antipatterns.length > rules.limits.antipatterns_max) errors.push(`antipatterns ${rules.antipatterns.length} > cap ${rules.limits.antipatterns_max}`);

const seen = new Set();
for (const r of rules.rules) {
  for (const k of ['id', 'title', 'dimension', 'severity', 'check', 'summary']) if (!r[k]) errors.push(`rule ${r.id || '?'} missing ${k}`);
  if (seen.has(r.id)) errors.push(`duplicate rule id ${r.id}`); seen.add(r.id);
  if (!['taste', 'gate'].includes(r.severity)) errors.push(`rule ${r.id} bad severity ${r.severity}`);
  if (!taste.includes(r.id)) errors.push(`rule ${r.id} not referenced in TASTE.md`);
}
for (const ap of rules.antipatterns) {
  if (!anti.includes(`## ${ap} `)) errors.push(`antipattern ${ap} missing card in ANTIPATTERNS.md`);
  if (!new RegExp(`[（(]${ap}[）)]`).test(taste)) errors.push(`antipattern ${ap} not referenced in TASTE.md`);
}
for (const f of ['spec/CHANGELOG.md', 'spec/DIRECTOR_CARD.md', 'spec/CALIBRATION.md', 'spec/ANTIPATTERNS.md', 'spec/archive/TASTE-v1.0.md']) if (!exists(f)) errors.push(`missing ${f}`);

// v2.1 实验扩展：文件存在 / 到期复核 / 词表齐全 / TASTE 索引
const extFiles = ['spec/EXTENSIONS.md', 'spec/EVIDENCE-OPUS56.md', 'spec/vocab/opus56-motion-skills.md'];
for (const f of extFiles) if (!exists(f)) errors.push(`missing extension file ${f}`);
if (exists('spec/EXTENSIONS.md')) {
  const ext = rd('spec/EXTENSIONS.md');
  if (!ext.includes('EXT-M') || !ext.includes('EXT-LT')) errors.push('EXTENSIONS.md missing EXT-M or EXT-LT section');
  if (!ext.includes('2027-03-31')) errors.push('EXTENSIONS.md missing expiry date 2027-03-31');
}
if (exists('spec/EVIDENCE-OPUS56.md')) {
  const ev = rd('spec/EVIDENCE-OPUS56.md');
  if (!ev.includes('254')) errors.push('EVIDENCE-OPUS56.md missing snapshot count 254');
}
if (exists('spec/vocab/opus56-motion-skills.md')) {
  const vocab = rd('spec/vocab/opus56-motion-skills.md');
  for (const s of ['Smash Title', 'Branch by Branch', 'Chapter Label Stack', 'Living Wordmark', 'KPI Quad Strip', 'Five Phone Fan', 'Copy Card Correction', 'Folder Grid Filing', 'Share Shift Stacked Columns']) if (!vocab.includes(s)) errors.push(`vocab missing skill: ${s}`);
  if (!vocab.includes('2027-03-31')) errors.push('vocab missing expiry date 2027-03-31');
}
if (rules.extensions) {
  for (const k of ['doc', 'vocab', 'evidence']) if (!rules.extensions[k] || !exists(rules.extensions[k])) errors.push(`rules.extensions.${k} missing or file not found`);
  if (rules.extensions.expires && new Date(rules.extensions.expires) < new Date()) warnings.push(`extensions expired (${rules.extensions.expires}) — re-review spec/EXTENSIONS.md`);
  info.extensions = { status: rules.extensions.status, expires: rules.extensions.expires };
}
for (const tag of ['EXT-M', 'EXT-LT', 'spec/EXTENSIONS.md']) if (!taste.includes(tag)) errors.push(`TASTE.md missing v2.1 extension index marker: ${tag}`);

const lanes = fs.readdirSync(path.join(ROOT, 'spec', 'lanes')).filter((f) => f.endsWith('.md'));
info.lanes = lanes.length;
if (!lanes.length) errors.push('no lane cards'); if (lanes.length > rules.limits.lanes_max) errors.push(`lanes ${lanes.length} > cap ${rules.limits.lanes_max}`);
for (const lane of lanes) { const c = fs.readFileSync(path.join(ROOT, 'spec', 'lanes', lane), 'utf8'); if (!c.includes('事件从哪来') || !c.includes('自检')) errors.push(`lane ${lane} missing required sections`); }

for (const f of ['rubric/JUDGE_PROMPT.md', 'rubric/judge-schema.json', 'rubric/COACH_PROMPT.md', 'rubric/DISTILL_PROMPT.md', 'rubric/judges.json', 'anchors/registry.example.json']) {
  if (!exists(f)) { errors.push(`missing ${f}`); continue; }
  if (f.endsWith('.json')) { try { JSON.parse(rd(f)); } catch (e) { errors.push(`${f} invalid JSON: ${e.message}`); } }
}
const registryFile = exists('anchors/registry.json') ? 'anchors/registry.json' : 'anchors/registry.example.json';
if (!exists(registryFile)) errors.push('missing anchors/registry.json (and no anchors/registry.example.json)');
let registry = { anchors: [], watch_sources: [], valid_until: null };
try {
  registry = JSON.parse(rd(registryFile));
  info.anchors = registry.anchors.length;
  info.anchors_source = registryFile;
  if (registry.valid_until && new Date(registry.valid_until) < new Date()) warnings.push(`anchors expired (${registry.valid_until})`);
if (!(registry.watch_sources || []).some((s) => s.id === 'awesome-opus5-6-videos')) warnings.push('watch_sources missing awesome-opus5-6-videos (v2.1 monitor source)');
} catch (e) { errors.push(`${registryFile} invalid JSON: ${e.message}`); }
for (const a of registry.anchors || []) if (a.path && !fs.existsSync(a.path)) warnings.push(`anchor ${a.id} path missing (refresh registry or copy registry.example.json → registry.json): ${a.path}`);

// 导演卡模板必填检查
const card = rd('spec/DIRECTOR_CARD.md');
for (const key of ['概念引擎', '状态表', '哇点', '色板与质感', '声音地图', '开写前 8 问', '制作路径', '镜头型', '扩展自检', 'EXT-M', 'EXT-LT']) if (!card.includes(key)) errors.push(`DIRECTOR_CARD missing section: ${key}`);

console.log(JSON.stringify({ ok: errors.length === 0, version, rules: info.rules, antipatterns: info.antipatterns, lanes: info.lanes, anchors: info.anchors, extensions: info.extensions || null, errors, warnings }, null, 2));
if (errors.length) process.exit(1);
