# taste-film

**纯代码视频的审美规格与强制生产流程——给 Flash 级 / 低成本模型用的「导演协议 + 反 PPT 体检 + 盲评闭环」。**

[![CI](https://github.com/rongyaoidea/taste-film/actions/workflows/ci.yml/badge.svg)](https://github.com/rongyaoidea/taste-film/actions/workflows/ci.yml)

> 适用：模型写动画代码 → 逐帧渲染/无头截帧 → ffmpeg 编码的纯代码视频（Canvas 2D / WebGL / SVG / Remotion / HyperFrames 等）。
> v2.1 实验扩展（`spec/EXTENSIONS.md`，2027-03-31 到期）：**混合离线管线**（Blender / Unreal / C++ / HyperFrames + 代码，EXT-M）与 **20–60 s 连续长镜**（EXT-LT）可套核心 18 条与全部门；9 个 Opus 5.6 运动语法候选在 `spec/vocab/opus56-motion-skills.md`。扩展不改不变量。
> 不适用：AI 生图 / 外部视频模型路线；也不替代你的渲染器。

## 它解决什么

Flash 级模型不缺「把代码跑起来」的能力，缺的是**导演决策**：每个场景都像 PPT、10 秒只有 3 个构图状态、所有元素同时淡入、信息太密太快、亮底上的字看不清、配乐是一条循环 loop。

`taste-film` 把「Opus / Fable 参考片的审美」拆成 Flash 能照做的四件事：

1. **规格**：`TASTE.md` v2.1（核心 = v2.0 —— 十诫、状态密度、阅读预算、限定色板、对比保护、声音段落、验尸表、验收门；另含 §12 实验扩展索引）。
2. **模板**：`spec/DIRECTOR_CARD.md`（写代码前必填，v2.1 增「制作路径 / 镜头型」与 §9 扩展自检）+ 5 张概念引擎卡（层压 / 印刷套准 / 光学仪器 / 档案纸本 / 机械装置）+ 11 张反例卡。
3. **体检验收**：`scripts/ppt-autopsy.mjs` 用机器指标查「像不像 PPT、有没有死段、音画是否对拍、色板是否漂移」。
4. **盲评与进化**：`make-eval-pack.mjs` → Opus/Fable 按 `rubric/JUDGE_PROMPT.md` 匿名打分 → `score-judges.mjs` 解盲聚合、噪声线、校准判定、写账本。
5. **实验扩展（v2.1，非不变量）**：`spec/EXTENSIONS.md`（EXT-M 混合工作流 6 项管线检查 / EXT-LT 连续长镜 5 条专属规则 + 30 s 模板）、`spec/vocab/opus56-motion-skills.md`（9 个 5.6 运动语法候选与策展频次）、`spec/EVIDENCE-OPUS56.md`（单源快照的取数与限制）。证据级别 E1，需 ≥2 轮独立验证才能晋升。

## 设计原则

- **服务低能力模型**：能写数字就写数字，能变检查项就不写感受；先照做，再谈风格。
- **不绑定模型版本**：不变量（`TASTE.md` §1 十诫）稳定；裁判与锚点是**带日期的夹具**。Opus/Fable 换代或 GitHub 参考仓库更新时，只刷新夹具并重测校准，不改写不变量。
- **只信相对进步**：同一参考片跨评委波动 0.3–0.5；`Δ < 0.4` 不解读；单裁判/无音频只算方向性。
- **规则不膨胀**：核心规则 ≤18 条、反例 ≤30 张、引擎卡 ≤8 张；新规则必须替换旧规则或设过期，晋升需 ≥2 轮独立证据。
- **诚实**：机器门全过 ≠ 好片（反例：开酥 V1 所有硬门全过，仍被用户批评「很像 PPT」）；示意曲线必须标注。

## 安装

```bash
git clone https://github.com/rongyaoidea/taste-film.git
cd taste-film

# 方式 A：安装到 OpenCode / Claude Code 的 skills 目录（会保留你已有的 registry.json / ledger.jsonl / 评估包）
node scripts/install-skill.mjs --target opencode   # → ~/.config/opencode/skills/taste-film
node scripts/install-skill.mjs --target claude     # → ~/.claude/skills/taste-film
node scripts/install-skill.mjs --target both
node scripts/install-skill.mjs --dir /your/skills/taste-film
```

也可直接把整个仓库放进 `~/.config/opencode/skills/taste-film/`（或 `~/.claude/skills/taste-film/`）。`SKILL.md` 在根目录；所有说明中的路径相对 **SKILL_ROOT**（`SKILL.md` 所在目录）。

安装后对 agent 说「**用 taste-film 做一个纯代码视频：……**」即可；触发词包括：纯代码视频、代码成片、代码逐帧、MG 动效、动态图形、科普解释片、像 PPT、太快了。

> `scripts/install-skill.mjs` 不会覆盖目标目录里已有的 `anchors/registry.json`、`evals/ledger.jsonl`、`evals/packs/*`、`evals/judges/*`。

## 强制流程（SKILL.md 摘要）

```
S0 读规格：TASTE.md + spec/rules.json + spec/ANTIPATTERNS.md + 选 1 张 spec/lanes/*.md
S1 填导演卡：复制 spec/DIRECTOR_CARD.md → 项目 DIRECTOR_CARD.md（没填不写代码）
S2 编码：v1 结构 → v2 字/色/质 → v3 声音/对齐（至少 2 轮返修，不许 v1 直出）
S3 机器验收：项目 QA + scripts/ppt-autopsy.mjs + scripts/check-spec.mjs
S4 抽帧自检：每状态 1 帧 + 最亮/最暗帧 + 最挤帧，对照反例卡
S5 盲评：make-eval-pack → Opus/Fable 裁判（JUDGE_PROMPT.md）→ score-judges --ledger；无强模型则七维自评
S6 归档：失败标签写进 evals/ledger.jsonl 与项目 README；≥2 轮证据才改规格
```

### 两条高频处方

| 症状 | 处方 |
|---|---|
| 用户说「太快了」 | **全局 `SLOW` 因子 + BGM BPM 同比例下降**（已验证：0.6× → 120→72 BPM，52.0→86.67 s，每篇 6→10 s，每个参数 1.25→2.08 s）；不要只拉长停顿 |
| 用户说「像 PPT」 | 删掉左文右卡/要点列表/常驻进度条；改满幅层带/巨字/物理物体；每 10 s 4–6 个**换构图**的状态；查 AP-01/03/13 |

## 工具速查

所有命令在仓库根目录执行（需要 Node 22+；`ppt-autopsy` 与 `make-eval-pack` 另需系统 `ffmpeg/ffprobe`）。

```bash
# 0) 一致性自检 + 工具自测（CI 也会跑）
node scripts/check-spec.mjs
node scripts/selftest.mjs               # 9 项断言：解盲/Δ=−0.21 不显著/参考 2 票/校准通过…

# 1) 反 PPT 体检（--palette 必须传完整色板，含钢灰/深墨/纸色等功能色）
node scripts/ppt-autopsy.mjs your-film.mp4 \
  --palette "#07090D,#F2E8D2,#F2B544,#E5622B,#6FE3C4,#EFE4CE,#8B949E,#17130F" \
  --json out/autopsy.json

# 2) 生成匿名盲评包（X/Y 随机、去元数据、10 关键帧、全片联系表、key.json 封存）
node scripts/make-eval-pack.mjs --a ours=your-film.mp4 --b ref=anchor.mp4 \
  --out evals/packs/pk-YYYYMMDD-topic --id pk-YYYYMMDD-topic

# 3) 把 evals/packs/pk-... 目录（不要给 key.json！）交给两个独立裁判（Opus / Fable 各一），
#    让它们按 JUDGE.md 观看并返回 taste-judge/v1 JSON，存到 evals/judges/pk-.../judge-a.json、judge-b.json

# 4) 解盲 + 聚合 + 校准 + 写账本（Δ 绝对值 ≥0.4 才显著）
node scripts/score-judges.mjs --pack evals/packs/pk-YYYYMMDD-topic \
  --judges evals/judges/pk-YYYYMMDD-topic/ --ours ours --ledger --note "改了什么"

# 5) 刷新巡检（只读）：上游仓库 HEAD、锚点 sha/有效期、裁判校准到期
node scripts/refresh-watch.mjs
```

### 输出读数怎么理解

- `summary.mean_ours` / `mean_ref` / `delta_mean`：七维均分与相对锚点的 Δ；`significant = |Δ| ≥ 0.4`。
- `summary.winner_votes`：`more_reference_like` 的票数（与均分分开看——历史上出现过 6.86 vs 6.86 平手但裁判仍判参考片更像成品）。
- `per_dimension`：重点盯 `concept_wow` 与 `motion_craft`（历史盲测最弱两项：5.8 / 5.4 vs 参考 7.6 / 7.2）。
- 盲评裁判槽位在 `rubric/judges.json`（judge-a、judge-b、coach、distiller），默认 `awaiting_model_access`；每次评审请把实际模型名+版本写进 judge JSON 与槽位 `last_used`，并按 `spec/CALIBRATION.md` 记录校准。

## 仓库结构

```
SKILL.md                        skill 入口（可安装到 OpenCode / Claude Code；所有路径相对 SKILL_ROOT）
TASTE.md                        审美规格 v2.1（v2.0 核心 + §12 实验扩展索引）
README.md / LICENSE (MIT)
spec/
  VERSION (2.1) · CHANGELOG.md · rules.json (18 条核心规则) · AUTOPSY_BASELINES.md
  DIRECTOR_CARD.md              写代码前必填的导演卡模板（v2.1：§0 制作路径/镜头型；§9 扩展自检）
  EXTENSIONS.md                 v2.1 实验扩展：EXT-M 混合工作流 / EXT-LT 连续长镜（2027-03-31 到期）
  EVIDENCE-OPUS56.md            Opus 5.6 索引快照的量化证据与限制（E1）
  vocab/opus56-motion-skills.md 9 个 Skillry Motion Skill 候选词表与策展频次
  ANTIPATTERNS.md               反例卡 AP-01…AP-11（含真实证据与修法）
  CALIBRATION.md                噪声线 0.4、锚点校验对、漂移记录模板
  AUTOPSY_BASELINES.md          8 支片的 ppt-autopsy 实测基线
  lanes/01…05-*.md              5 张概念引擎卡
  archive/TASTE-v1.0.md         v1.0 冻结存档
rubric/
  JUDGE_PROMPT.md · judge-schema.json · COACH_PROMPT.md · DISTILL_PROMPT.md · judges.json
anchors/
  registry.example.json         锚点模板（copy → registry.json 填本地路径；registry.json 已 gitignore）
  README.md                     锚点卫生、同长度对比、刷新与到期规则
evals/
  README.md · ledger.example.jsonl
  selftest/                     合成夹具 + pack-fixture（node scripts/selftest.mjs 用，非真实评审）
  packs/ judges/                个人评估数据（gitignore；仅保留 .gitkeep）
scripts/
  ppt-autopsy.mjs               反 PPT 体检：状态密度/死段/运动 CV/音画切点/墨量/色板/响度 + flags
  make-eval-pack.mjs            盲评包生成（X/Y 随机、去元数据、关键帧、联系表、封存 key）
  score-judges.mjs              多裁判解盲聚合、Δ、噪声线、胜票、校准判定、写账本
  check-spec.mjs                规格一致性自检
  selftest.mjs                  工具自测（9 项断言，无 ffmpeg 依赖）
  refresh-watch.mjs             上游/锚点/裁判校准巡检（只读）
  install-skill.mjs             安装到 OpenCode / Claude Code / 自定义目录
examples/autopsy-sample.json    体检输出样例（已脱敏）
.github/workflows/ci.yml        CI：规格校验 + 语法检查 + 自测
```

## 实测基线（来自真实项目）

`scripts/ppt-autopsy.mjs` 在 8 支片上的读数（10 fps 抽样；详见 `spec/AUTOPSY_BASELINES.md`）：

| 片 | 时长 | 状态数 | 状态/10s | 最长静止 | 音画切点命中 | flags |
|---|---|---|---|---|---|---|
| 外部参考 09-bauhaus（mg-styles-15） | 10 s | 10 | 10.0 | 0 s | 6/6 | 无 |
| 外部参考 22-hud | 10 s | 4 | 4.0 | 0 s | 1/1 | 片头黑帧（参考片自身特征） |
| **反例：开酥 V1（PPT 基线）** | 76.8 s | 21 | **2.73** | **4.9 s** | 14/16 | `LOW_STATE_DENSITY` + `LONG_STILL_SPAN` |
| 开酥 V2 快板（120 BPM） | 52.0 s | 33 | **6.35** | 1.6 s | 17/18 | 仅 `LONG_STILL_SPAN`（设计内） |
| **开酥 V2 慢板（0.6× / 72 BPM）** | 86.67 s | 42 | **4.85** | 2.7 s | **19/19** | 仅 `LONG_STILL_SPAN`（P2 48 层设计停留，人工确认） |

- V1 的所有硬门（时长/BT.709/−14 LUFS/TP/黑帧）都过了，仍被用户批评「很像 PPT」→ 所以有了反 PPT 体检与版式规则。
- V1 反馈「太快了」→ 慢板用全局 0.6× + BGM 72 BPM 同比例重渲；体检状态密度 4.85 仍高于提醒线，说明慢 ≠ 空。
- 说明：这些读数只证明启发式指标与人工判断同向，不替代人工抽帧与盲评。

## 模型与上游仓库更新怎么办

| 会变的东西 | 处理 |
|---|---|
| Opus / Fable 换代 | 只更新 `rubric/judges.json` 槽位实际模型与 `spec/CALIBRATION.md`；重跑锚点校验对（外部参考应胜内部迭代基线），漂移则该轮作废重校准 |
| 上游仓库有新成片/模板（awesome-opus5-5-videos、awesome-opus5-6-videos、awesome-claude-5-5-videos、awesome-fable5-2-videos、mg-styles-15） | `node scripts/refresh-watch.mjs` 查看；人工挑同长度同类型新片 → 与旧锚点/内部片两两盲评 → 替换 `anchors/registry.json` 同角色旧片（旧 id 不重用，记 `retired`）。5.6 索引目前只作 `watch_sources` 监控，不设锚点 |
| 模型越强、审美水位上涨 | 不变量不动；趋势类引擎卡带 `expires`；阈值只在 ≥2 轮独立证据后改并写 `CHANGELOG.md` |
| 连续失败出现新模式 | 反例卡先入库（≤30 张），再通过 `rubric/DISTILL_PROMPT.md` 提规则改动（≤5 条/次、需替换旧规则） |

## 边界与未完成

- **尚无真实 Opus/Fable 评分**：本仓库作者的会话模型是 DeepSeek V4.1 Flash，无法证明 Opus/Fable 在线；`rubric/judges.json` 槽位状态为 `awaiting_model_access`。盲评提示词、Schema、盲评包/解盲/聚合/校准脚本已就绪并用合成夹具自测；`score-judges --ledger` 路径已实测。
- `ppt-autopsy` 是启发式提醒线：同背景换字会被计为状态、手绘逐帧抖动会被当运动；flags 必须回看对应时间段。色板偏离需要传完整色板。
- 锚点与参考片（如 mg-styles-15，MIT）不随仓库分发；`anchors/registry.example.json` 只给角色与说明，需自行 clone 来源并填本地路径。
- 上游 `git ls-remote` 巡检在离线/网络受限环境会显示 `remote-check-failed`，需人工复核。

## 历史依据与致谢

- 语料与参考：`awesome-claude-5-5-videos`（CC BY 4.0，athemeroy）、`awesome-opus5-5-videos`（yihui-dev）、`awesome-opus5-6-videos`（yihui-dev；仅 2026-12-22 索引快照，无成片，E1）、`awesome-fable5-2-videos`（yihui-dev）、`mg-styles-15`（MIT，Vincentwei1021）。
- 五轮历史盲评：包豪斯 v1→v5 从 5.71 到 6.86（参考片五轮均值 7.17；同一参考片波动 6.86–7.43）；差距集中在 `concept_wow` 与 `motion_craft`。
- 本规格由真实项目「开酥的物理 V1 → V2 → V2 慢板」的返工与用户反馈（「很像 ppt」「太快了」「主动调用审美规格」）蒸馏而来。

## License

[MIT](LICENSE)。引用与链接的上游仓库/成片/字体各自遵循其原始许可；本仓库不包含它们的二进制文件。
