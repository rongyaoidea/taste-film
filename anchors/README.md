# 锚点片（anchors）使用说明

- **模板**：`registry.example.json`（schema `taste-anchors/v1`，`path: null`）。第一次使用时复制为 `anchors/registry.json`，给每个锚点填本机 `path`，用下面的命令算 `sha256_24` 与 `bytes`：
  ```bash
  node -e "const fs=require('fs'),c=require('crypto');const p=process.argv[1];console.log(JSON.stringify({bytes:fs.statSync(p).size,sha256_24:c.createHash('sha256').update(fs.readFileSync(p)).digest('hex').slice(0,24)}))" /path/to/anchor.mp4
  ```
  `registry.json` 是个人夹具清单，已被 `.gitignore` 忽略（不要把你本机路径/私有片提交进仓库）；仓库里只保留模板。
- **字段**：`id / role / family / label / path / duration_s / sha256_24 / bytes / source / use / added`。
- **角色**：
  - `external_ref`：外部强参考（S 档，如 mg-styles-15 的 Opus 类成片）；
  - `in_house`：内部锚点；
  - `in_house_baseline`：反例基线（越不像它越好）；
  - `in_house_current`：当前内部最好成片（下一支片的对手）。
- **只作对照，不进成片**：锚点版权归原作者；不要剪辑/搬运到交付物里，也不要把锚点视频提交进本仓库。
- **同长度同类对比**：盲评对手必须与成片同长度档（10 s vs 10 s；15 s vs 15 s；60 s+ 对 60 s+），否则只按归一化指标看。
- **刷新（夹具会旧）**：模型换代或上游仓库更新时：
  1. `node scripts/refresh-watch.mjs` 看哪些上游有更新；
  2. 人工从新作品里挑 1 部同长度、同类型的高分参考 → 用 `make-eval-pack.mjs` 与现有锚点或内部片做两两盲评；
  3. 新片替换同角色旧片（旧 id 保留，记入 `retired`）；
  4. 重测裁判对已知锚点对（A1 vs B1）的判断，若漂移写进 `spec/CALIBRATION.md` 并重校准。
- **到期**：`valid_until` 默认 90 天；到期前必须复核。
- **禁止**：把锚点分数当我们的分数；参考片自身跨评委波动 0.3–0.5，单轮 0.4 内差异不解读。
