#!/usr/bin/env node
// scripts/install-skill.mjs — 把 taste-film 安装到 agent 的 skills 目录（opencode / claude-code / 自定义目录）
// usage: node scripts/install-skill.mjs [--target opencode|claude|both] [--dir <path>] [--dry-run]
// 不会覆盖目标里已有的 anchors/registry.json、evals/ledger.jsonl、evals/packs/*、evals/judges/*。
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import url from 'node:url';

const HERE = path.dirname(url.fileURLToPath(import.meta.url));
const SRC = path.resolve(HERE, '..');
const argv = process.argv.slice(2);
const opt = (k, d = null) => { const i = argv.indexOf('--' + k); return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
const dry = argv.includes('--dry-run');
let targets = [];
const dir = opt('dir');
const target = opt('target', dir ? null : 'opencode');
if (dir) targets.push({ name: 'custom', dest: path.resolve(dir) });
else if (target === 'both') {
  targets.push({ name: 'opencode', dest: path.join(os.homedir(), '.config', 'opencode', 'skills', 'taste-film') });
  targets.push({ name: 'claude', dest: path.join(os.homedir(), '.claude', 'skills', 'taste-film') });
} else if (target === 'opencode') targets.push({ name: 'opencode', dest: path.join(os.homedir(), '.config', 'opencode', 'skills', 'taste-film') });
else if (target === 'claude') targets.push({ name: 'claude', dest: path.join(os.homedir(), '.claude', 'skills', 'taste-film') });
else { console.error('unknown --target (use opencode|claude|both) or pass --dir <path>'); process.exit(1); }

const skipIfDir = new Set(['node_modules', '.git', 'out', 'examples']);
function copyTree(src, dst, rel) {
  const st = fs.statSync(src);
  if (st.isDirectory()) {
    if (skipIfDir.has(path.basename(src))) return;
    if (!dry) fs.mkdirSync(dst, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      if (entry === 'registry.json' && path.basename(src) === 'anchors') continue; // personal fixture, never install
      copyTree(path.join(src, entry), path.join(dst, entry), rel ? `${rel}/${entry}` : entry);
    }
  } else {
    if (src === path.join(SRC, 'evals', 'ledger.jsonl') || src === path.join(SRC, 'anchors', 'registry.json')) return;
    if (!dry) { fs.mkdirSync(path.dirname(dst), { recursive: true }); fs.copyFileSync(src, dst); }
  }
}

// copyTree is used for the whole package minus local-only data
for (const t of targets) {
  if (path.resolve(t.dest) === SRC) { console.log(`skip: target equals source (${t.dest})`); continue; }
  console.log(`${dry ? '[dry-run] ' : ''}install → ${t.name}: ${t.dest}`);
  if (dry) continue;
  for (const entry of ['SKILL.md', 'README.md', 'LICENSE', 'TASTE.md', 'spec', 'rubric', 'scripts', 'anchors']) copyTree(path.join(SRC, entry), path.join(t.dest, entry), entry);
  // evals: install docs + selftest + example ledger; preserve user data
  fs.mkdirSync(path.join(t.dest, 'evals', 'packs'), { recursive: true });
  fs.mkdirSync(path.join(t.dest, 'evals', 'judges'), { recursive: true });
  for (const entry of ['README.md', 'ledger.example.jsonl', 'selftest']) copyTree(path.join(SRC, 'evals', entry), path.join(t.dest, 'evals', entry), `evals/${entry}`);
  const ledger = path.join(t.dest, 'evals', 'ledger.jsonl');
  if (!fs.existsSync(ledger)) copyTree(path.join(SRC, 'evals', 'ledger.example.jsonl'), ledger, 'evals/ledger.jsonl');
  for (const d of ['packs', 'judges']) { const g = path.join(t.dest, 'evals', d, '.gitkeep'); if (!fs.existsSync(g)) fs.writeFileSync(g, ''); }
  console.log('  done. Ask your agent: "用 taste-film 做一个纯代码视频 …"');
}
