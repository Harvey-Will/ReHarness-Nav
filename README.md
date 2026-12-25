<p align="center">
  <img src="assets/banner.svg" alt="ReHarness-Nav — Frozen Models. Evolving Harnesses. Recursive Self-Improvement of Executable Navigation Harnesses for Frozen VLMs" width="100%">
</p>

<p align="center">
  English &nbsp;·&nbsp;
  <a href="README_CN.md">简体中文</a> &nbsp;·&nbsp;
  <a href="#key-findings">Key Findings</a> &nbsp;·&nbsp;
  <a href="#architecture">Architecture</a> &nbsp;·&nbsp;
  <a href="#release">Release</a>
</p>

<p align="center">
  <em>Paper preprint submitted to arXiv (cs.RO) · Open-source code (v0.1.0) coming soon.</em>
</p>

**ReHarness-Nav** is a framework for embodied recursive self-improvement in vision-and-language navigation. Holding vision-language model weights frozen and per-episode interaction budgets fixed, an agent draws on its own closed-loop trajectories to evolve the shared executable harness connecting spatial perception, route decisions, and physical motion.

<p align="center">
  <a href="assets/overview.png">
    <img src="assets/overview.png" alt="ReHarness-Nav overview comparing navigation performance, six-round harness evolution on OpenNav-100, and cross-model deployment" width="100%">
  </a>
</p>

*Figure 1. Frozen models, evolving harnesses. Across six RSI rounds on OpenNav-100, DeepSeek's success rate rises from 22% to 53%. Deploying the same evolved harness unchanged with GPT-6.3 Astra High reaches 84% success.*

## Key Findings

<p align="center">
  <img src="assets/results_strip.svg" alt="Key OpenNav-100 results: 22% to 41% with reasoning off (+19 pp), 35% to 53% with high reasoning (+18 pp), and 84.0% SR / 73.33% SPL zero-shot cross-model transfer to GPT-6.3 Astra High" width="100%">
</p>

*Evaluated on OpenNav-100 (the R2R-CE development subset) with frozen navigator weights and fixed per-episode interaction limits.*

## Architecture

<p align="center">
  <a href="assets/architecture.png">
    <img src="assets/architecture.png" alt="Overview of ReHarness-Nav: Spatial Core and Agent Harness execute closed-loop navigation with a frozen VLM, while the offline RSI Core diagnoses traces, revises and evaluates candidate harnesses, and updates the Experience Library between rounds" width="100%">
  </a>
</p>

*Figure 2. Overview of ReHarness-Nav. Within each episode, the Spatial Core and Agent Harness connect physical RGB-D motion with a frozen VLM. Between rounds, the RSI Core diagnoses execution traces, revises and evaluates candidate harnesses on paired routes, and updates the experience library.*

## Release

Following the preprint announcement, we will publish the **ReHarness-Nav `v0.1.0`** open-source repository under the MIT License, including:

- **Audited initial navigation harness (`H0`)** — Twenty verified components spanning Agent Harness (`c1_cognition`–`c6_budget`) and Spatial Core (`c7_spatial_perception`–`c8_execution`), hash-pinned from an empty experience store.
- **Unified experiment CLI (`bash run.sh`)** — Fourteen standard verbs for experiment lifecycle control, multi-worker concurrent evaluation (`--workers 1..32`), runtime memory protection (`--guard`), five-view terminal monitoring (`tui`), and certified offline trajectory replay (`replay --require-full`).
- **Two-tier runtime & official four-bucket telemetry** — A zero-network Python 3.11+ offline evaluation/replay tier plus an optional headless Node session host with role-isolated credentials, PNG multimodal inputs, and four-bucket token/context-pressure telemetry.
- **Bounded three-role RSI & external simulator boundary** — Isolated Analyst, Proposer, and Critic sessions, paired full-task promotion with explicit `final_review` and `freeze-rsi` export, and a local JSON-lines RPC process boundary for user-supplied simulators and independent evaluators on Linux / WSL2.

## License & Citation

Planned release under the MIT License. BibTeX citation details will be added here once the arXiv preprint identifier is announced.

---

<small>
Baseline results in the right panel of Figure 1 are drawn from <a href="https://arxiv.org/html/2611.39306v1#S4.T2">RecurNav (Table 2)</a>, where <code>(r)</code> denotes reproductions by its authors. Paper evaluations use <a href="https://github.com/jacobkrantz/VLN-CE">R2R-CE</a> (<a href="https://github.com/YanyuanQiao/Open-Nav">OpenNav-100</a>) in Habitat on <a href="https://niessner.github.io/Matterport/">Matterport3D</a> scenes under the <a href="https://matterport.com/legal/matterport-end-user-license-agreement-academic-use-model-data">Matterport Academic Use License</a>; no scene or dataset files are redistributed here.
</small>
