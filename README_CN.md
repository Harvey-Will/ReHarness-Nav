<p align="center">
  <img src="assets/banner_zh.png" alt="ReHarness-Nav：面向冻结视觉语言模型的可执行导航架构的递归自我改进" width="100%">
</p>

<p align="center">
  <a href="https://harvey-will.github.io/ReHarness-Nav/zh/"><img src="assets/btn_project_zh.svg" alt="项目主页" height="38"></a>
  &nbsp;&nbsp;
  <a href="https://harvey-will.github.io/ReHarness-Nav/zh/leaderboard/"><img src="assets/btn_bench_zh.svg" alt="ReHarness-Bench 榜单" height="38"></a>
</p>

<p align="center">
  <a href="README.md">English</a> &nbsp;·&nbsp; <strong>简体中文</strong> &nbsp;&nbsp;|&nbsp;&nbsp; <em>论文和开源代码 v0.1.0 即将公开。</em>
</p>

在视觉语言导航中，具身智能体如何理解空间、选择路线和执行运动，取决于视觉语言模型与外围导航架构的协同配合。**ReHarness-Nav** 在冻结模型权重、固定单题交互预算的前提下，利用闭环执行轨迹在轮间**协同演化智能体交互层（Agent Harness）与空间执行核（Spatial Core）**。

<p align="center">
  <a href="assets/overview.png">
    <img src="assets/overview.png" alt="ReHarness-Nav 成果总览：三种配置对比、OpenNav-100 六轮架构演化及跨模型部署结果" width="100%">
  </a>
</p>

*图 1. 冻结模型，演化导航架构。在 OpenNav-100 上，关闭思考经四轮 RSI，DeepSeek 的成功率从 22%（`H0`）升至 41%（`H4`）；开启高思考并沿 Astra 分支再演化两轮后达到 53%（`H6-A`）。将 `H6-A` 原样迁移至 GPT-6.3 Astra High，成功率达到 84%。*

## ReHarness-Bench v0.1.0 导航榜单

**ReHarness-Bench v0.1.0** 在 R2R-CE 子集 OpenNav-100 上固定由 RSI 迭代生成的 **`H6-A`** 架构评测不同导航模型，全部轨迹均已通过离线 Habitat 回放认证。

<p align="center">
  <a href="https://harvey-will.github.io/ReHarness-Nav/zh/leaderboard/">
    <img src="assets/bench_sr_zh.png" alt="ReHarness-Bench v0.1.0 导航成功率榜单（固定 H6-A，OpenNav-100，8 组 VLM 配置对比）" width="100%">
  </a>
</p>

*点击上图前往 [**ReHarness-Bench v0.1.0 交互榜单 ↗**](https://harvey-will.github.io/ReHarness-Nav/zh/leaderboard/)，查看完整指标（SPL、OSR、nDTW）、单题输出 Token、预估费用、帕累托散点图与 SVG 导出。*

## 核心结果

### 导航性能与交互效率的帕累托改进

固定导航器 **DeepSeek-V4.1-Flash-1017 · High**，在 OpenNav-100 的同一组 100 道任务上，H6-A 比 H0 多完成 18 道任务，同时减少了原语动作、计分请求与输出 Token。

| 指标 | H0 | H6-A | 变化 |
| --- | ---: | ---: | ---: |
| 成功率（SR） | 35% | 53% | **+18 个百分点** |
| 路径加权成功率（SPL） | 30.05% | 41.46% | **+11.41 个百分点** |
| 每题平均原语动作数 | 173.60 | 130.36 | **−24.91%** |
| 计分请求总数 | 6,485 | 4,593 | **−29.18%** |
| 输出 Token 总量 | 8,544,218 | 4,393,738 | **−48.58%** |

*每组汇总 100 条计分轨迹。计分请求按评测账本统计，剔除报错与上下文压缩请求。输出 Token 取自 DSH 会话日志，包含思考与回答。*

### 架构演化与跨模型部署对照（`OpenNav-100`）

| 实验阶段 | 导航模型 | 思考 | 架构 | SR | SPL | 说明 |
| --- | --- | :---: | :---: | ---: | ---: | --- |
| 主对照演化（4 轮） | DeepSeek Flash | OFF | `H0` | 22% | 19.05% | 初始最小可执行架构 |
| 主对照演化（4 轮） | DeepSeek Flash | OFF | `H4` | **41%** | **32.60%** | 新增 27、丢失 8、保留 14（SR 差值的 95% 置信区间 `[+8, +30]` pp） |
| 高思考基线参照 | DeepSeek Flash | High | `H0` | 35% | 30.05% | 同一初始架构开启高思考 |
| 分支共同起点 | DeepSeek Flash | High | `H4` | 41% | 33.23% | 仅切换思考深度，不改 `H4` 程序 |
| Neon 分支（4 轮） | DeepSeek Flash | High | `H8-N` | 46% | 38.69% | 持续协同演化感知、规划与运动控制 |
| Astra 分支（2 轮） | DeepSeek Flash | High | `H6-A` | **53%** | **41.46%** | 集中修订交互层观测提示与路线指引 |
| 跨模型零修改部署 | GPT-6.3 Astra | High | `H6-A` | **84%** | **73.33%** | 固定 `H6-A` 仅更换导航器；85 道进入目标区的任务中，84 道成功停止 |

*DeepSeek Flash 指 `DeepSeek-V4.1-Flash-1017`。我们将 R2R-CE 的 OpenNav-100 子集用作开发集（Habitat 仿真环境、10 个 Matterport3D 场景共 100 条指令）。评测采用单视角 RGB-D 与位姿，单题上限 500 原语动作与 100 次计入预算的工具调用。成功要求机器人主动停止且距目标测地线距离严格小于 3 m。*

## 总体架构

<p align="center">
  <a href="assets/architecture.png">
    <img src="assets/architecture.png" alt="ReHarness-Nav 总体架构：单题内 Spatial Core 与 Agent Harness 协同冻结 VLM 执行闭环导航，轮间 RSI Core 基于执行轨迹完成诊断、修订、配对评测并更新经验库" width="100%">
  </a>
</p>

*图 2. ReHarness-Nav 总体架构。在线导航时，智能体交互层与空间执行核将冻结的视觉语言模型接入仿真环境。轮次之间，递归改进核利用多条轨迹积累的经验修订共享架构。*

- **Agent Harness（智能体交互层）** — 将导航指令、带标注的多模态视图与上一步运动反馈组织为结构化上下文，供冻结 VLM 判断路线、选择路点并决定停止。
- **Spatial Core（空间执行核）** — 基于已观测 RGB-D 与位姿构建局部空间地图，规划通往目标路点的可执行路径并控制连续运动，将实际位移与受阻中断及时回传给交互层。
- **RSI Core（递归改进核）** — 在每轮结束后离线对照观测、决策与真实轨迹，定位共性失效模式并对上述两个在线模块及其协作方式提出代码修订；严格按完整任务的配对结果决定晋升，采纳有效修订进入下一代，同时将未采纳修订揭示的反例写入经验库。

## 发布计划

预印本公开后，我们计划以 MIT 协议发布 **ReHarness-Nav v0.1.0**。研究者可从原始架构 H0 和空经验库出发，独立开展导航架构演化实验。

- **初始导航架构 H0** — 包含智能体交互层与空间执行核的完整最小可执行基线，默认配合空经验库启动；榜单所用的 H6-A 架构计划单独开放。
- **完整 RSI 演化闭环** — 内置分析、提议与评审三角色协作流程，支持按完整任务的配对结果自动筛选候选架构，并沉淀演化经验供后续轮次复用。
- **实验管理** — 通过统一命令行配置实验、监看运行状态、断点续跑并生成评测报告。
- **离线回放与仿真器对接** — 接入自备的 Habitat 环境和已获许可的数据集，无需调用模型即可回放已记录的动作并核验指标。

## 引用与数据来源

BibTeX 引用信息将在 arXiv 正式编号公布后补充。

---

<small>
图 1 右侧雷达图中的基线方法结果引自 <a href="https://arxiv.org/html/2611.39306v1#S4.T2">RecurNav（表 2）</a>，其中 <code>(r)</code> 表示该文作者的复现结果。论文评测基于 <a href="https://aihabitat.org/">Habitat</a> 仿真环境中的 <a href="https://github.com/jacobkrantz/VLN-CE">R2R-CE</a>（<a href="https://github.com/YanyuanQiao/Open-Nav">OpenNav-100</a>）与 <a href="https://niessner.github.io/Matterport/">Matterport3D</a> 场景，遵循 <a href="https://matterport.com/legal/matterport-end-user-license-agreement-academic-use-model-data">Matterport 学术使用协议</a>；本仓库不分发任何原始场景或数据集文件。
</small>
