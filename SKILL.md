---
name: taste-film
description: 纯代码/混合管线视频审美规格与强制生产流程（服务 Flash 级 / 低成本模型）。任何纯代码视频、代码成片、Canvas/WebGL/SVG/Remotion/HyperFrames 逐帧动画、Blender/Unreal/C++ 离线渲染短片、20–60 s 连续长镜、代码 MG 动效、科普解释片、产品动效片、开场片、风格练习，在写第一行画面代码之前必须先调用。包含：TASTE.md v2.1 规格、18 条规则、11 张反例卡、5 张概念引擎卡、导演卡模板、反 PPT 体检脚本、盲评包生成与评分脚本、Opus/Fable 裁判与教练提示词、锚点/校准刷新机制；v2.1 实验扩展：混合工作流（EXT-M）、连续长镜（EXT-LT）、9 个 Opus 5.6 运动语法候选（带频次与证据边界）。触发词：纯代码视频、代码视频、代码成片、代码逐帧、纯代码 MG、MG 动效、动态图形、motion graphics、科普解释片、动效宣传片、code video、审美规格、像 PPT、太快了、taste-film、TASTE.md、混合工作流、Blender、Unreal、HyperFrames、连续长镜、一镜到底、单镜头、20–60 秒、Opus 5.6。
license: MIT
compatibility: opencode, claude-code, windows, macos, linux
---

# taste-film — 纯代码视频审美协议（强制入口）

> **SKILL_ROOT** = 本 `SKILL.md` 所在目录。下文所有路径都相对 `SKILL_ROOT`。读文件前先把 `SKILL_ROOT` 解析成绝对路径。
> 当前规格版本见 `spec/VERSION`（v2.1：核心基线 v2.0 不变 + 带过期日的实验扩展 `spec/EXTENSIONS.md`）。本 skill 不替代规格，只强制你按顺序读它、照它做。
> 服务对象：**Flash 级 / 低成本模型**。能照抄数字就不靠悟性；先照做，再谈风格。

## 为什么存在

Flash 级模型不缺「把代码跑起来」的能力，缺的是**导演决策**：状态太少、版式像 PPT、所有元素同时动、太快、亮底看不清、声音是循环 loop。本协议把审美拆成：可照抄的数字 + 反例卡 + 每版必跑的机器体检 + 盲评/复盘。**照做即可显著抬高下限；不要凭感觉跳过。**

## 铁律（任何时候）

1. **没读规格不写代码；没填导演卡不写代码。**
2. **v1 不许直出**：至少 v1 结构 → v2 字/色/质 → v3 声音/对齐；每轮抽帧检查。
3. **每 10 s 4–6 个构图状态**（换构图，不是换字）；一次只读一个点。
4. **禁 PPT 模板**：左文右卡 + 要点列表 + 常驻进度条 = 返工（AP-01）。
5. 亮底/亮层带上的字必须加暗角、深墨色或实底胶囊；**最亮帧也要能读**（AP-06）。
6. 用户说「太快了」→ **全局放慢（源时间 × SLOW）+ BGM BPM 同比例下降**，不要只拉长停顿。
7. 交付前：`qa` 硬门全过 + `ppt-autopsy`（记录 flags 并解释）+ 联系表人工审阅 + 盲评/红队自评。
8. 不伪造数据图；示意曲线标注「示意」；适用边界写进画面（INV-16）。

## 强制流程

### S0 加载（1 分钟）
读：
- `SKILL_ROOT/TASTE.md`（v2.1：十诫、状态密度、对比保护、声音、验收门、Flash 协议、§12 扩展索引）
- `SKILL_ROOT/spec/rules.json`（18 条规则 ID）
- `SKILL_ROOT/spec/ANTIPATTERNS.md`（反例卡 AP-01…AP-11）
- 从 `SKILL_ROOT/spec/lanes/` 选 **1 张** 概念引擎卡（`01-lamination` / `02-print-registration` / `03-optical-instrument` / `04-archive-paper` / `05-mechanical-toy`，或新写一张）
- 科普/数据片：确认「示意/重绘」声明与适用范围。
- **条件阅读（命中才读）**：brief 是 **混合离线管线**（Blender / Unreal / C++ / HyperFrames + 代码）或 **20–60 s 单镜头 / 连续长镜 / 一镜到底** 时，追加读 `SKILL_ROOT/spec/EXTENSIONS.md` + `SKILL_ROOT/spec/vocab/opus56-motion-skills.md`（数据口径见 `spec/EVIDENCE-OPUS56.md`）；在导演卡 §0 填「制作路径 / 镜头型」、§9 过对应自检。扩展只放宽怎么产出，18 条规则与门照样全过。

### S1 导演卡（写代码前，必须）
复制 `SKILL_ROOT/spec/DIRECTOR_CARD.md` 到项目 `DIRECTOR_CARD.md` 并逐项填写：
- 概念引擎（lane）、一句话概念、事件 3 种、转场 3 种、质感来源；
- 状态表：时间 / 状态名 / 唯一读点 / 辅文 / 事件 / 入出场 / 主体与占比 / 停留秒数（字数÷5）/ 阅读预算；
- 哇点位置（55%–70%）与形态（不是更大更亮）；
- 色板（≤5 + 纸/墨）、对比保护策略、字体层级；
- 声音地图（段落 / BGM 变化 / SFX cue / 母带目标）；
- 3 个最大风险与对策；最后过「开写前 8 问」。
可选但推荐：把导演卡喂给强模型按 `SKILL_ROOT/rubric/COACH_PROMPT.md` 做红队挑刺（不写代码）。

### S2 编码（按规格的配方）
- 帧=时间纯函数；禁 `Date.now()` / `Math.random()` / `performance.now()`；随机布局用固定种子。
- 字体必须 `document.fonts.load` + `fonts.ready`；渲染器显式 BT.709；音频 48 kHz、−14 LUFS ±1、真峰 ≤ −1 dBFS。
- 密集信息片：每篇/每段 ≥ 8–10 s；单状态停留 ≥ 2 s；时间不够先删内容，不加密度。

### S3 机器验收（每版必跑）
1. 项目 QA（时长/分辨率/fps/BT.709/响度/真峰/黑段/静音）与联系表。
2. 反 PPT 体检：
   ```bash
   node "$SKILL_ROOT/scripts/ppt-autopsy.mjs" <成片.mp4> --palette "<本片完整色板>" --json "<out/autopsy.json>"
   ```
   读 `state_density_per_10s`、`longest_still_s`、`motion.cv`、`audio.cut_sync.rate`、`ink_mean`、`palette_mean_dist` 与 flags。flags 是提醒线：设计内定格/微动要人工确认并在 README 写解释；解释不了就改。色板必须包含功能色（如钢灰/深墨/纸色），否则会误报 PALETTE_DRIFT。
3. 规格自检：`node "$SKILL_ROOT/scripts/check-spec.mjs"` 应 `ok:true`。

### S4 抽帧自检 + 返修（≥2 轮）
- 每个状态抽 1 帧 + 最亮/最暗帧 + 最挤帧；对照 `ANTIPATTERNS.md` 逐条过。
- 只修被证据命中的问题；不要为了「更多元素」乱加。记录每轮改了什么。

### S5 盲评 / 红队自评
- 有 Opus / Fable 等强模型可用时（推荐）：
  ```bash
  node "$SKILL_ROOT/scripts/make-eval-pack.mjs" --a ours=<本片.mp4> --b ref=<同长度锚点.mp4> --out "$SKILL_ROOT/evals/packs/<pack-id>" --id <pack-id>
  ```
  把 pack 目录（**不要给 key.json**）交给两个独立裁判（Opus / Fable 各一），用 `JUDGE.md`；把两份 JSON 存到 `evals/judges/`，然后：
  ```bash
  node "$SKILL_ROOT/scripts/score-judges.mjs" --pack "$SKILL_ROOT/evals/packs/<pack-id>" --judges "$SKILL_ROOT/evals/judges/<pack-id>/" --ours ours --ledger
  ```
  只信「相对锚点的 Δ（≥0.4 才算超出噪声）」与「更像参考级成品的胜票」；重点盯 `concept_wow` / `motion_craft`。
- 没有强模型时：按 `SKILL_ROOT/rubric/JUDGE_PROMPT.md` 的七维与反例卡做诚实自评（第一版 5–7 分，不许通胀），写 3 个最弱维度与修法。

### S6 归档与规格反馈
- 项目 README 写：规格版本、使用的 lane、状态数、QA/体检关键读数、flags 解释、盲评结果（如有）、已知限制。
- 失败标签与修法追加到 `SKILL_ROOT/evals/ledger.jsonl`（`--ledger` 或手动 JSONL）。
- 同一失败在 ≥2 支片出现 → 才可提规格改动；参考 `SKILL_ROOT/rubric/DISTILL_PROMPT.md` 写提案到 `spec/CHANGELOG.md`，不直接重写不变量。
- 刷新夹具：`node "$SKILL_ROOT/scripts/refresh-watch.mjs"`；首次使用先复制 `anchors/registry.example.json` → `anchors/registry.json` 并填本地锚点路径。

## 常用处方

| 症状 | 处方 |
|---|---|
| 「太快了」 | `SLOW` 全局因子 + BGM BPM 同比例降（例：0.6× → 120→72 BPM），每篇 ≥ 8–10 s，单状态 ≥ 2 s |
| 「像 PPT」 | 删掉左文右卡/要点列表/常驻进度条；重写成满幅层带/巨字/物理物体；每 10 s ≥ 4 个构图状态 |
| 亮底看不清 | 左下暗角 scrim `rgba(7,9,13,0.5–0.9)`、深墨字、实底胶囊；最亮帧复核 |
| 没哇点 | 在 55–70% 放一次结构重排/材质反转（铜液漫过、晶体重排、整屏翻纸），之前降级大效果 |
| 声音廉价 | 写段落式编曲（breakdown/drop/抬升/解决）；分轨重配平；每个硬切 whoosh + sub impact；尾音淡出 |
| 像模板/每片一样 | 换一张 lane 卡，用它的物理重新设计事件与转场 |
| 长镜没事件 / 一路匀速推镜 | 走 EXT-LT：状态密度照旧（≥4×时长/10 个，20 s ≥8 / 30 s ≥12 / 60 s ≥24），每个状态写得出「A→B」；哇点 55%–70%；声音锚点改成每个状态转换一记；字不许被镜头带出画 |
| 混合渲染翻车（偏色/错帧/缺字/随机颗粒/对不上拍） | 走 EXT-M 六查：fps×总帧数、渲染→编码一条显式 BT.709 链、文字在可控层排、噪点/物理固定种子两次渲染 hash 一致、默认粒子/景深不算状态、离线混音对成片时间码 ±2 帧 |
| 想不出事件怎么动 | 翻 `spec/vocab/opus56-motion-skills.md` 9 个候选语法（Smash Title / Branch by Branch / Chapter Label Stack / Living Wordmark / KPI Quad Strip / Five Phone Fan / Copy Card Correction / Folder Grid Filing / Share Shift Stacked Columns）；先选 lane 物理再选词，每片 ≥3 种、每种入场只用一次 |

## 路径速查（相对 SKILL_ROOT）

| 内容 | 路径 |
|---|---|
| 当前规格 / 版本 | `TASTE.md` / `spec/VERSION` |
| 规则表 / 变更 / 校准 / 体检基线 | `spec/rules.json` / `spec/CHANGELOG.md` / `spec/CALIBRATION.md` / `spec/AUTOPSY_BASELINES.md` |
| 扩展档案（实验，2027-03-31 到期） | `spec/EXTENSIONS.md`（EXT-M 混合工作流 / EXT-LT 连续长镜） |
| 5.6 运动语法候选 + 证据快照 | `spec/vocab/opus56-motion-skills.md` / `spec/EVIDENCE-OPUS56.md` |
| 引擎卡 | `spec/lanes/01…05-*.md` |
| 反例卡 | `spec/ANTIPATTERNS.md` |
| 导演卡模板 | `spec/DIRECTOR_CARD.md` |
| 裁判 / 教练 / 蒸馏提示词 | `rubric/JUDGE_PROMPT.md` / `COACH_PROMPT.md` / `DISTILL_PROMPT.md` |
| 评分 Schema / 裁判槽位 | `rubric/judge-schema.json` / `rubric/judges.json` |
| 锚点模板与说明 | `anchors/registry.example.json` / `anchors/README.md` |
| 脚本 | `scripts/ppt-autopsy.mjs`、`make-eval-pack.mjs`、`score-judges.mjs`、`check-spec.mjs`、`refresh-watch.mjs`、`install-skill.mjs`、`selftest.mjs` |
| 评分账本 | `evals/ledger.jsonl`；格式见 `evals/README.md` |
| 自测夹具 | `evals/selftest/`（合成夹具，不是真实评审） |
