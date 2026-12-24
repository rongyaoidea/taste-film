# 证据快照 · Opus 5.6 作品索引（yihui-dev/awesome-opus5-6-videos）

> 取数日期：2026-12-25（本机 `gh api` 读取仓库默认分支）。仓库 HEAD `8fd43da`；`pushed_at = 2026-12-22T12:56:25Z`；7 个 commit 全在 2026-12-22；无 release/tag；7 stars。**证据级别 E1：单源、作者自称、整理者二次加工。**

## 1. 仓库是什么、不是什么

- 来源：`https://github.com/yihui-dev/awesome-opus5-6-videos`（与 `yihui-dev/awesome-opus5-5-videos` 同作者；5.5 仓库 12-22 在 README 顶部加了指向本仓库的横幅）。
- 仓库内容（git tree 实测）：`README.md` 22.8 KB、`collections/` 6 篇分类页 90.5 KB、`covers/` 255 张 webp 封面 9.7 MB、`data/videos.json` 190 KB、`prompts/` 254 篇 440.6 KB、`skills/` 9 张 webp 预览 28.9 KB、MIT LICENSE。
- **没有成片文件**。播放链接全部指向 `skillry.dev`（带 UTM 推广参数）与原作者 X 帖；封面与成片版权归原作者，MIT 只覆盖索引与重混 prompt。
- 254 条 prompt **全部**（254/254）是 Skillry 写的重混提示：`Create an original … coded animation inspired by “<标题>”. … Use your own artwork. Return a standalone HTML file with deterministic timing and a replay button.` —— **不是原作者 prompt**，不能当原始提示词语料。
- 归属口径：整理者按作者在 X 帖里的自称收录（仓库 README 原话大意：每条作品的模型归属来自原帖，未检查私有模型日志，重混建议是 Skillry 的）。本快照未独立核实任何一条，也未重跑。

## 2. 作品面（n = 254，231 位作者）

| 指标 | 数值 |
|---|---|
| 分类 | Games 61 · Stories 57 · Motion 53 · 3D 38 · Science 27 · Products 18 |
| 时长 | 5–60 s；中位数 29 s；均值 30.9 s |
| 时长分布 | 5–9 s: 9 · 10–14: 19 · 15–19: 28 · **20–29: 75 · 30–39: 57 · 40–49: 25 · 50–60: 41** |
| 20–60 s 合计 | **198 / 254 = 78.0%**（20–39 s 132 / 254 = 52.0%） |
| 重混 prompt 要求的画幅 | landscape 188 · portrait 56 · square 10（是 prompt 要求，不是实测成片画幅） |
| 入选 3:15 混剪 reel | 62 条（`cue` 字段） |
| 9 个 Skillry Motion Skill 标签 | 恰好每条 1 个，合计 254（见 §4） |

**「连续长镜」的证据强度要降级看**：20–60 s 是主流时长（78%），但作者原话里明确写 continuous / unbroken / 一镜到底 / ワンカット 的是少数。可点名者如《A gallop through art history》42 s“one unbroken gallop”、《Inside a strand of hair》52 s“one continuous shot”、《Seattle folds into Kunming》38 s“one continuous shot”、《Diving into neon》20 s“C++ / 4K60fps / ワンカット”。**不要把 “one-shot / one-shotted”（多数指「一次 prompt 成型」）误读成单镜头。** 因此 `EXT-LT` 记为「冒头的新形态、候选」，不是「5.6 主流范式」。

## 3. 混合工作流线索（仅关键词计数，不是普查）

对 `quote` 原帖摘录做关键词计数（摘录可能截断，只算趋势信号）：

| 关键词 | 提及条数 |
|---|---:|
| Blender | 18 |
| Unreal | 1 |
| C++ | 1 |
| Python | 2 |
| Three.js | 4 |
| HyperFrames | 2 |
| "no video model / no image model" 类表述 | 6 |
| "one prompt / 1 prompt / single prompt" 类表述 | 38 |

- 分类里 3D 38 条 + Games 61 条 + Products 18 条 = 117 条（46%），其中相当一部分是**可交互网页/游戏/配置器**，不是可直接盲评的成片；也有的明说用了 Blender、Unreal、Blender+Cycles、Unreal Engine+Blender 等混合工作流。也就是说：**5.6 索引里有用的部分只是纯代码/混合管线做出来的影片子集**，本文件不把 254 条都算作 taste-film 适用对象。
- 结论仅支持「存在并值得单独建 EXT-M 档案」，不支持改写核心 18 条。

## 4. 9 个 Skillry Motion Skill 标签频次

| 标签 | 条数 | 占比 |
|---|---:|---:|
| Smash Title | 58 | 22.8% |
| Branch by Branch | 58 | 22.8% |
| Chapter Label Stack | 55 | 21.7% |
| Living Wordmark | 21 | 8.3% |
| KPI Quad Strip | 19 | 7.5% |
| Five Phone Fan | 17 | 6.7% |
| Copy Card Correction | 12 | 4.7% |
| Folder Grid Filing | 8 | 3.1% |
| Share Shift Stacked Columns | 6 | 2.4% |

- 频次反映**整理者的策展标注**（按题材/类别偏性分配；例如游戏、冲浪、赛车也会被标 KPI Quad Strip），不是对作品运动结构的实测，也不代表全网流行度。标签没有官方定义，`spec/vocab/opus56-motion-skills.md` 里的释义由标签名 + 代表 prompt 推断，须以实际抽帧为准。
- n < 15 的三项只作存在性证据。

## 5. 采信规则与限制

1. **单源 + 单日建库**：254 条索引由同一作者在 2026-12-22 一天内 7 个 commit 完成，之后到 2026-12-25 无新增内容；不能代表长期趋势。
2. **作者自称归属**：所谓 Opus 5.6 作品都来自作者在 X 的声明，未验证；部分作者贴的是测试中的模型或混合工作流（Blender/Unreal/C++ 等），「由 Opus 5.6 完成」的边界模糊。
3. **无成片可审**：本仓库无视频文件，无法对 254 条跑 `ppt-autopsy`、QA 或盲评；`covers/*.webp` 只能看封面。
4. **商业偏向**：所有播放/技能链接指向 `skillry.dev` 并带推广参数；Skillry 同时售卖 Motion Skills 课程/工具。「9 个 Skill 频次」同时是营销陈列。
5. **不得升级为不变量**：按 taste-bench 维护规则（`spec/CHANGELOG.md`、`spec/rules.json` 的 `evidence_rounds_to_promote = 2`），单源快照只够支撑**带过期日的实验扩展**（`spec/EXTENSIONS.md`、`spec/vocab/opus56-motion-skills.md`），不够改 18 条规则或加核心反例卡。
6. **复核计划**：`2027-03-31` 前用 ≥2 轮独立制作/评审验证 EXT-M、EXT-LT 与词表；若仓库持续更新（可加入 watch_sources 观察），用新快照重算本文件数字。过期未复核则视为过期候选。

## 6. 复现方式

```powershell
# 仓库状态
gh api repos/yihui-dev/awesome-opus5-6-videos --jq "{pushed_at,default_branch,stargazers_count}"
gh api "repos/yihui-dev/awesome-opus5-6-videos/commits?per_page=20"
# 原始数据（UTF-8），再在 Node/Python 中解析统计
gh api repos/yihui-dev/awesome-opus5-6-videos/contents/data/videos.json -H "Accept: application/vnd.github.raw" > videos.json
```
