# 规格变更记录

## v2.0 — 2026-12-21

**触发**：开酥 V1 被用户批评「像 PPT」；V2（LAMINATION，快板 52 s → 慢板 86.67 s）按 TASTE 重做后，用户要求把审美规格做成主动调用、可持续自优化的系统，并明确其服务对象是 Flash 级低成本模型；Opus/Fable 等强模型与 GitHub 参考片会持续更新。

**新增/改动**（相对 `archive/TASTE-v1.0.md`）：

1. **模型版本解耦**：区分「不变量 / 规则表 / 引擎卡与反例卡（会过时）/ 裁判与锚点（带日期，需刷新）」；新增 `spec/CALIBRATION.md`、`anchors/registry.json`、`rubric/judges.json`、`scripts/refresh-watch.mjs`。
2. **反 PPT 硬禁令（INV-13）**：新增 5 条版式禁令与 6 种解药；反例卡 AP-01。
3. **状态密度与阅读预算（INV-14）**：每 10 s 4–6 个完整构图状态；4–6 字/秒；每 1.5 s ≤ 1 新概念；「太快」处方 = 全局放慢 + BPM 同比例下降（0.6× / 72 BPM 已验证）。
4. **对比保护（INV-08 扩展）**：亮层带上的文字必须加暗角/深色字/实底胶囊（AP-06）。
5. **声音升级（INV-10 扩展）**：段落式编曲、分轨重配平、SFX 映射表、硬切与 onset ≤ 2 帧（AP-09）。
6. **科学诚实（INV-16）**：示意曲线与重绘必须标注；适用边界写入画面（AP-11）。
7. **机器验收门扩充**：新增 `scripts/ppt-autopsy.mjs`（状态密度、无事件段、运动能量变异、音画切点命中、墨量、色板偏离）；阈值均来自实测校准。
8. **盲评协议升级**：每轮 ≥ 2 裁判、可交换 X/Y、只信相对锚点 Δ、噪声线 0.4；新增 `rubric/JUDGE_PROMPT.md`、`rubric/judge-schema.json`、`scripts/make-eval-pack.mjs`、`scripts/score-judges.mjs`、`evals/ledger.jsonl`。
9. **红队陪练与蒸馏器**：`rubric/COACH_PROMPT.md`、`rubric/DISTILL_PROMPT.md`；规则晋升需 ≥ 2 轮独立证据，单次最多 5 条，必须替换或设过期。
10. **概念引擎卡**：`spec/lanes/` 首批 5 张（层压、印刷套准、光学仪器、档案纸本、机械装置），防止所有片套同一个模板。
11. **低能力模型执行协议**：`spec/DIRECTOR_CARD.md`（写代码前必填）与 §9 三版返修流程；全局 `taste-film` skill 强制先读规格。

**保留不变**：十诫原意、7 维 rubric 与 1–10 分锚点、盲评五轮的历史分数口径。

## v1.0 — 2026-12-12（冻结存档）

最初从 1,401 条 Opus 5.5 语料 + 15 支成片 + 官方制作指南蒸馏的十诫与验收门；原文见 `archive/TASTE-v1.0.md`。五轮盲评把包豪斯短片从 5.71 拉到 6.86（参考片均值 7.17）；差距集中在 `concept_wow` 与 `motion_craft`。
