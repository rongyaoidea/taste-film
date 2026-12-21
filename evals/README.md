# evals — 评估账本与材料

```
evals/
  ledger.jsonl                 # 追加式账本（个人/项目数据，已 gitignore；首次使用从 ledger.example.jsonl 复制）
  ledger.example.jsonl         # 账本格式示例（5 轮历史存档 + 1 条工具自测）
  packs/<pack-id>/             # make-eval-pack.mjs 生成：X.mp4 Y.mp4 X/ Y/ sheet-X.jpg sheet-Y.jpg JUDGE.md sealed key.json
  judges/<pack-id>-*.json      # 裁判按 rubric/JUDGE_PROMPT.md 返回的 JSON（taste-judge/v1）
  selftest/                    # 合成夹具自测（不是真实评审；CI 会跑）
  refresh-YYYY-MM-DD.json      # refresh-watch.mjs 的巡检输出（已 gitignore）
```

## 一轮标准流程（在仓库根目录执行）

```bash
# 1) 生成匿名盲评包（X/Y 随机；去元数据；同长度锚点；不要重名）
node scripts/make-eval-pack.mjs --a ours=<ours.mp4> --b ref=<ref.mp4> --out evals/packs/pk-YYYYMMDD-topic --id pk-YYYYMMDD-topic

# 2) 把 evals/packs/pk-...（不给 key.json！）交给两个独立裁判（Opus / Fable 各一），用 JUDGE.md
#    裁判返回 JSON 存到 evals/judges/pk-YYYYMMDD-topic/judge-a.json、judge-b.json

# 3) 解盲 + 聚合 + 写账本
node scripts/score-judges.mjs --pack evals/packs/pk-YYYYMMDD-topic \
  --judges evals/judges/pk-YYYYMMDD-topic/ --ours ours --ledger --note "一句话说明本轮改了什么"

# 4) 校准对检查（A1 09-bauhaus 应胜 B1 内部包豪斯 v5）
node scripts/make-eval-pack.mjs --a ours=<you>/bauhaus-v5.mp4 --b ref=<clone>/mg-styles-15/videos/09-bauhaus.mp4 \
  --out evals/packs/calib-YYYYMMDD-bauhaus --id calib-YYYYMMDD-bauhaus
# 评分后加 --expect-winner ref；若多数裁判选 ours，该轮作废并按 spec/CALIBRATION.md 重校准。
```

## 读数纪律

- 只有 `summary.delta_mean` 绝对值 ≥ 0.4（`noise_threshold`）才算超出噪声；更小的差异不解读。
- `more_reference_like` 的胜票与分数分开看：历史上有过「七项均分持平（6.86 vs 6.86）但裁判仍判参考片更像成品」。
- 单裁判 / 单顺序 / 无音频（`audio_available=false`）的结果只算方向性；必须用第二裁判或交换 X/Y 再评后才可写进规格证据。
- 重点看 `concept_wow` 与 `motion_craft` 的 Δ（历史最弱两项）。
- 裁判没看过成片全程（`full_watch=false`）或格式不合 schema 会被 `score-judges.mjs` 警告/拒绝。

## 账本记录格式（`ledger.jsonl`）

每行一个 JSON，至少包含：`ts, kind, pack_id, ours, ref, judge_count, mean_ours, mean_ref, delta_mean, significant, winner_votes, per_dimension, source, note`。
- `kind: "eval"` 新盲评；`"archive"` 历史存档（5 轮包豪斯，来源 REPORT-01 口径）；`"selftest"` 工具自测（不参与结论）。

## 工具自测

```bash
node scripts/selftest.mjs
# PASS ×9：解盲、均值、Δ=−0.21 不显著、参考 2 票、校准通过、逐维 Δ（concept_wow −1 / typography +1）
```
`evals/selftest/fixtures/` 是**合成夹具**（judge_model = `selftest-fixture-*`），不是真实裁判评分。
