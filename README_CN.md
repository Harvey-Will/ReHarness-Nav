<div align="center">

# ReHarness-Nav

*冻结模型，演化导航架构。*

**面向冻结视觉语言模型的可执行导航架构的递归自我改进**

张和玮 (Hewei Zhang)

[English](README.md) · 简体中文

*论文与代码即将公开。*

</div>

---

**ReHarness-Nav** 是一套面向视觉语言导航的递归自我改进框架。在模型权重与单题交互预算保持不变的条件下，智能体利用自身的执行经验，持续演化连接空间感知、路线决策与运动执行的共享架构。

<p align="center">
  <a href="assets/overview.png">
    <img src="assets/overview.png" alt="ReHarness-Nav 成果总览：三种配置对比、OpenNav-100 六轮架构演化及跨模型部署结果" width="100%">
  </a>
</p>

*图 1. 冻结模型，演化导航架构。在 OpenNav-100 上经过六轮 RSI，DeepSeek 的成功率从 22% 提升至 53%。将同一架构部署至 GPT-6.3 Astra High，成功率达到 84%。*

## 核心结果

我们采用 **DeepSeek-V4.1-Flash-1017** 作为导航器，在用作开发集的 R2R-CE 子集 OpenNav-100 上评测架构演化：

- **关闭思考（4 轮演化）** — 成功率从 **22% 提升至 41%**，路径加权成功率（SPL）从 **19.05% 提升至 32.60%**。
- **高思考配置（续演 2 轮）** — 成功率达到 **53%**，SPL 达到 **41.46%**。
- **跨模型部署** — 将同一架构原样部署至 **GPT-6.3 Astra High**，达到 **84% 成功率**与 **73.33% SPL**。

## 发布计划

预印本公开后，我们将陆续发布 ReHarness-Nav 框架、初始导航架构 H0、配置示例，以及评测、回放与分析工具。

---

<small>
图 1 右侧雷达图中的基线方法结果引自 <a href="https://arxiv.org/html/2611.39306v1#S4.T2">RecurNav（表 2）</a>，其中 <code>(r)</code> 表示该文作者的复现结果。评测基于 Habitat 仿真环境中的 <a href="https://github.com/jacobkrantz/VLN-CE">R2R-CE</a>（<a href="https://github.com/YanyuanQiao/Open-Nav">OpenNav-100</a>）与 <a href="https://niessner.github.io/Matterport/">Matterport3D</a> 场景，遵循 <a href="https://matterport.com/legal/matterport-end-user-license-agreement-academic-use-model-data">Matterport 学术使用协议</a>；本仓库不分发任何原始场景或数据集文件。
</small>
