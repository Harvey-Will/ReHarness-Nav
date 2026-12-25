<p align="center">
  <img src="assets/banner.svg" alt="ReHarness-Nav — 冻结模型，演化导航架构：面向冻结视觉语言模型的可执行导航架构的递归自我改进" width="100%">
</p>

<p align="center">
  <a href="README.md">English</a> &nbsp;·&nbsp;
  简体中文 &nbsp;·&nbsp;
  <a href="#核心结果">核心结果</a> &nbsp;·&nbsp;
  <a href="#总体架构">总体架构</a> &nbsp;·&nbsp;
  <a href="#发布计划">发布计划</a>
</p>

<p align="center">
  <em>预印本已提交至 arXiv（cs.RO）· 开源框架代码（v0.1.0）即将公开。</em>
</p>

**ReHarness-Nav** 是一套面向视觉语言导航的具身递归自我改进框架。在视觉语言模型权重冻结、单题交互预算不变的条件下，智能体利用自身的闭环执行轨迹，持续演化连接空间感知、路线决策与物理运动的共享可执行架构。

<p align="center">
  <a href="assets/overview.png">
    <img src="assets/overview.png" alt="ReHarness-Nav 成果总览：三种配置对比、OpenNav-100 六轮架构演化及跨模型部署结果" width="100%">
  </a>
</p>

*图 1. 冻结模型，演化导航架构。在 OpenNav-100 上经过六轮 RSI，DeepSeek 的成功率从 22% 提升至 53%。将同一演化架构原样部署至 GPT-6.3 Astra High，成功率达到 84%。*

## 核心结果

<p align="center">
  <img src="assets/results_strip.svg" alt="OpenNav-100 核心结果：关闭思考 22% 至 41%（+19 pp），高思考 35% 至 53%（+18 pp），跨模型复用至 GPT-6.3 Astra High 达到 84.0% 成功率与 73.33% SPL" width="100%">
</p>

*在用作开发集的 R2R-CE 子集 OpenNav-100 上评测，全程保持导航模型权重冻结与单题交互预算不变。*

## 总体架构

<p align="center">
  <a href="assets/architecture.png">
    <img src="assets/architecture.png" alt="ReHarness-Nav 总体架构：单题内 Spatial Core 与 Agent Harness 协同冻结 VLM 执行闭环导航，轮间 RSI Core 基于执行轨迹完成诊断、修订、配对评测并更新经验库" width="100%">
  </a>
</p>

*图 2. ReHarness-Nav 总体架构。单题内由 Spatial Core 与 Agent Harness 衔接物理观测、建图运动与冻结 VLM 决策；轮间由 RSI Core 基于执行轨迹完成诊断、候选修订、配对评测与经验库更新。*

## 发布计划

预印本正式公开后，我们将以 MIT 协议发布 **ReHarness-Nav `v0.1.0`** 完整开源代码仓库，包含：

- **经审计的初始导航架构（`H0`）** — 覆盖 Agent Harness（`c1_cognition`–`c6_budget`）与 Spatial Core（`c7_spatial_perception`–`c8_execution`）的 20 个原始文件，哈希锁定且初始经验库为空。
- **统一实验入口（`bash run.sh`）** — 14 个标准动词，覆盖生命周期控制、有界多并发评测（`--workers 1..32`）、运行时内存守护（`--guard`）、五视图终端监看（`tui`）与可认证无模型轨迹重放（`replay --require-full`）。
- **两层清晰运行时与四桶官方遥测** — 纯 Python 3.11+ 零联网离线评测与回放路径，以及可选无头 Node 会话宿主，支持角色级凭据隔离、PNG 多模态输入与四桶 token / 上下文水位遥测统计。
- **有界三角色 RSI 与外部仿真器边界** — 分析/提议/评审三角色隔离会话、完整任务配对晋升与显式 `final_review` / `freeze-rsi` 固化重载，以及面向 Linux / WSL2 用户自备仿真器与独立评测器的本地 JSON-lines RPC 边界。

## 许可与引用

计划采用 MIT 协议开源。BibTeX 引用信息将在 arXiv 正式编号公布后补充。

---

<small>
图 1 右侧雷达图中的基线方法结果引自 <a href="https://arxiv.org/html/2611.39306v1#S4.T2">RecurNav（表 2）</a>，其中 <code>(r)</code> 表示该文作者的复现结果。论文评测基于 Habitat 仿真环境中的 <a href="https://github.com/jacobkrantz/VLN-CE">R2R-CE</a>（<a href="https://github.com/YanyuanQiao/Open-Nav">OpenNav-100</a>）与 <a href="https://niessner.github.io/Matterport/">Matterport3D</a> 场景，遵循 <a href="https://matterport.com/legal/matterport-end-user-license-agreement-academic-use-model-data">Matterport 学术使用协议</a>；本仓库不分发任何原始场景或数据集文件。
</small>
