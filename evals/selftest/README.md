# selftest — 工具自测夹具（不是真实评审）

- `pack-fixture/key.json`：合成盲评包（pack_id `selftest-mini`，X=`ours`、Y=`ref`；无视频文件，仅用于 `score-judges.mjs` 解盲/聚合）。
- `fixtures/judge-a.json`、`fixtures/judge-b.json`：合成裁判 JSON（`judge_model = selftest-fixture-*`）。
- 运行：`node scripts/selftest.mjs`（仓库根目录）。期望：
  - 我方均分 6.79，参考 7.00，Δ = −0.21（< 0.4 噪声线，`significant=false`）；
  - `more_reference_like`：参考 2 票；
  - 校准判定通过（`--expect-winner ref`）；
  - 逐维 Δ：`concept_wow = −1`，`design_typography = +1`。
- 这些文件**不是 Opus/Fable 的真实评分**，不得写进 `ledger.jsonl` 当盲评证据；`rubric/judges.json` 的裁判槽位默认 `awaiting_model_access`，接入真实模型后请记录实际模型名与校准日期。
