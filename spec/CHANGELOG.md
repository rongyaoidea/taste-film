# 规格变更记录

## v2.1 — 2026-12-25（实验扩展包；核心规则零改动）

**触发**：Opus 5.6 于 2026-12-21 发布；GitHub 上出现 `yihui-dev/awesome-opus5-6-videos`（254 条作者自称 5.6 作品索引，2026-12-22 建库）。索引显示三类新形态：混合工作流（Blender / Unreal / C++ / HyperFrames + 代码）、20–60 s 长时长与连续长镜、9 个 Skillry Motion Skill 标签。**证据为单源、单日、作者自称、无成片（E1）**，按 `evidence_rounds_to_promote = 2` 不足以改任何核心规则或加反例卡。

**新增（全部标 experimental，`2027-03-31` 到期复核）**：
1. `spec/EXTENSIONS.md`：EXT-M 混合工作流（6 项管线检查：帧率总帧数 / BT.709 色彩链 / 文字层 / 固定种子 / 运动不凑状态 / 离线混音对成片）；EXT-LT 连续长镜（20–60 s、0–1 硬切、状态密度照旧、声音锚点改为每状态转换、字不能被动出画）。
2. `spec/vocab/opus56-motion-skills.md`：9 个运动语法候选 + 策展频次（Smash Title 58 / Branch by Branch 58 / Chapter Label Stack 55 / Living Wordmark 21 / KPI Quad Strip 19 / Five Phone Fan 17 / Copy Card Correction 12 / Folder Grid Filing 8 / Share Shift Stacked Columns 6），仅作导演卡可选词，不新增 lane。
3. `spec/EVIDENCE-OPUS56.md`：数据快照与限制（254 条、231 作者、时长 5–60 s / 中位 29 s、20–60 s 占 198 条、254 条 prompt 全是 Skillry 重混提示而非原始 prompt、无成片、商业链接）。
4. `spec/DIRECTOR_CARD.md` §0 增「制作路径 / 镜头型」两行；§9 增 EXT-M / EXT-LT 按需自检（「开写前 8 问」原样保留）。
5. `TASTE.md` 增 §12 扩展索引；`rubric/JUDGE_PROMPT.md` 校准纪律补一句「连续长镜按构图/主体/关系变化计状态，不因无硬切扣分，也不因运镜本身加分」。
6. `anchors/registry.example.json` 的 `watch_sources` 增 `yihui-dev/awesome-opus5-6-videos`（只读监控，不设为锚点）。
7. `scripts/check-spec.mjs` 增扩展文件存在性、到期日、导演卡扩展字段与 watch_sources 监控项校验。

**不动**：十诫、INV-01…INV-18、11 张反例卡、5 张 lane 卡、7 维 rubric 与锚点 sha。

**如何转正**：用 EXT-M 与 EXT-LT 各做 ≥2 轮独立成片（机器门全过 + 盲评相对锚点 Δ ≥0.4 或胜票），再把其中稳定者按 `rubric/DISTILL_PROMPT.md` 提案写回 `rules.json` / 反例卡 / 新 lane（lane 上限 8）。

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
