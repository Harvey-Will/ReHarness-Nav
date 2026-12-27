<p align="center">
  <img src="assets/banner_en.png" alt="ReHarness-Nav: Recursive Self-Improvement of Executable Navigation Harnesses for Frozen VLMs" width="100%">
</p>

<p align="center">
  <a href="https://harvey-will.github.io/ReHarness-Nav/"><img src="assets/btn_project_en.svg" alt="Project Page" height="38"></a>
  &nbsp;&nbsp;
  <a href="https://harvey-will.github.io/ReHarness-Nav/leaderboard/"><img src="assets/btn_bench_en.svg" alt="ReHarness-Bench Leaderboard" height="38"></a>
</p>

<p align="center">
  <strong>English</strong> &nbsp;·&nbsp; <a href="README_CN.md">简体中文</a> &nbsp;&nbsp;|&nbsp;&nbsp; <em>Paper and open-source code (v0.1.0) coming soon.</em>
</p>

In vision-and-language navigation, how an embodied agent interprets space, chooses routes, and executes motion depends jointly on the foundation model and its surrounding harness. **ReHarness-Nav** keeps vision-language model weights frozen and per-episode interaction budgets fixed, using closed-loop execution traces to **co-evolve the Agent Harness and Spatial Core** across rounds.

<p align="center">
  <a href="assets/overview.png">
    <img src="assets/overview.png" alt="ReHarness-Nav overview comparing navigation performance, six-round harness evolution on OpenNav-100, and cross-model deployment" width="100%">
  </a>
</p>

*Figure 1. Frozen models, evolving harnesses. On OpenNav-100, four RSI rounds with reasoning off lift DeepSeek from 22% (`H0`) to 41% (`H4`); enabling high reasoning and evolving two further rounds reaches 53% (`H6-A`). Deploying `H6-A` unchanged with GPT-6.3 Astra High reaches 84% success.*

## ReHarness-Bench v0.1.0

**ReHarness-Bench v0.1.0** evaluates foundation models on the OpenNav-100 subset of R2R-CE with the RSI-evolved **`H6-A`** harness held fixed; all trajectories are certified via offline Habitat replay.

<p align="center">
  <a href="https://harvey-will.github.io/ReHarness-Nav/leaderboard/">
    <img src="assets/bench_sr_en.png" alt="ReHarness-Bench v0.1.0 Navigation Success Rate Leaderboard across 8 VLM configurations on OpenNav-100 with fixed H6-A" width="100%">
  </a>
</p>

*Click the figure to open the interactive [**ReHarness-Bench v0.1.0 Leaderboard ↗**](https://harvey-will.github.io/ReHarness-Nav/leaderboard/) for full rankings (SPL, OSR, nDTW), per-task output tokens, estimated costs, Pareto scatter plots, and SVG exports.*

## Key Findings

### Pareto Improvement in Performance and Interaction Efficiency

With **DeepSeek-V4.1-Flash-1017 · High** as the navigator, H6-A completed 18 more tasks than H0 on the same 100 OpenNav-100 instructions while using fewer primitive actions, scored requests, and output tokens.

| Metric | H0 | H6-A | Change |
| --- | ---: | ---: | ---: |
| Success rate (SR) | 35% | 53% | **+18 pp** |
| Success weighted by path length (SPL) | 30.05% | 41.46% | **+11.41 pp** |
| Mean primitive actions per task | 173.60 | 130.36 | **−24.91%** |
| Total scored requests | 6,485 | 4,593 | **−29.18%** |
| Total output tokens | 8,544,218 | 4,393,738 | **−48.58%** |

*Totals cover 100 scored episodes per harness. Scored requests exclude errors and context compression. Output tokens include reasoning and answers recorded in DSH sessions.*

### Harness Evolution & Cross-Model Deployment (`OpenNav-100`)

| Setting | Navigator | Reasoning | Harness | SR | SPL | Notes |
| --- | --- | :---: | :---: | ---: | ---: | --- |
| Primary RSI (4 rounds) | DeepSeek Flash | OFF | `H0` | 22% | 19.05% | Initial minimal harness |
| Primary RSI (4 rounds) | DeepSeek Flash | OFF | `H4` | **41%** | **32.60%** | +27 gained, −8 lost, 14 retained (95% CI for the SR change: `[+8, +30]` pp) |
| High-reasoning reference | DeepSeek Flash | High | `H0` | 35% | 30.05% | Same initial harness at high reasoning |
| Branching point | DeepSeek Flash | High | `H4` | 41% | 33.23% | Reasoning switch without editing `H4` |
| Neon lineage (4 rounds) | DeepSeek Flash | High | `H8-N` | 46% | 38.69% | Co-evolves perception, planning & motion control |
| Astra lineage (2 rounds) | DeepSeek Flash | High | `H6-A` | **53%** | **41.46%** | Refines Agent Harness cues & route prompts |
| Cross-model deployment | GPT-6.3 Astra | High | `H6-A` | **84%** | **73.33%** | Of 85 episodes that reached the goal region, 84 ended in a successful stop |

*DeepSeek Flash denotes `DeepSeek-V4.1-Flash-1017`. We used OpenNav-100 for development (100 instructions across 10 Matterport3D scenes in Habitat, single-view RGB-D + pose, up to 500 primitive actions and 100 budgeted tool calls per episode). Success requires an explicit stop strictly within 3 m geodesic distance of the goal.*

## Architecture

<p align="center">
  <a href="assets/architecture.png">
    <img src="assets/architecture.png" alt="Overview of ReHarness-Nav: Spatial Core and Agent Harness execute closed-loop navigation with a frozen VLM, while the offline RSI Core diagnoses traces, revises and evaluates candidate harnesses, and updates the Experience Library between rounds" width="100%">
  </a>
</p>

*Figure 2. Overview of ReHarness-Nav. The Agent Harness and Spatial Core connect the frozen VLM to the simulated environment. Between rounds, the RSI Core uses experience from multiple trajectories to revise the shared harness.*

- **Agent Harness** — Organizes the instruction, annotated observations, and motion feedback into structured context so the frozen VLM can decide routes, waypoints, and stopping.
- **Spatial Core** — Builds an observed-only local occupancy/color map from RGB-D and pose, plans executable paths to chosen waypoints, executes continuous motion with clearance checks, and reports actual displacement and interruptions back to the Agent Harness.
- **RSI Core** — Offline between rounds, diagnoses recurring failure modes across trajectories, proposes and reviews code edits to either or both online modules, and promotes candidates only on paired full-episode evaluation—carrying adopted edits forward while recording counterexamples revealed by rejected revisions in the experience library.

## Release

After the preprint appears, we plan to release **ReHarness-Nav v0.1.0** under the MIT License. Researchers can run independent experiments starting from the original H0 harness and an empty experience library.

- **Original H0 Baseline** — A complete minimal executable harness covering both the Agent Harness and Spatial Core, starting from an empty experience store. The H6-A harness used on the leaderboard is planned as a separate release.
- **End-to-End RSI Loop** — Built-in three-role workflow for trace analysis, code revision, and review, with paired full-episode evaluation to promote winning architectures and preserve lessons across rounds.
- **Experiment Management** — Configure, monitor, and resume runs and generate evaluation reports from a single command-line interface.
- **Offline Replay & Simulator Integration** — Connect a local Habitat installation and licensed data to replay recorded actions and verify metrics without calling a model.

## Citation & Data Sources

BibTeX citation details will be added here once the arXiv preprint identifier is announced.

---

<small>
Baseline results in the right panel of Figure 1 are drawn from <a href="https://arxiv.org/html/2611.39306v1#S4.T2">RecurNav (Table 2)</a>, where <code>(r)</code> denotes reproductions by its authors. Evaluations use <a href="https://github.com/jacobkrantz/VLN-CE">R2R-CE</a> (<a href="https://github.com/YanyuanQiao/Open-Nav">OpenNav-100</a>) in <a href="https://aihabitat.org/">Habitat</a> on <a href="https://niessner.github.io/Matterport/">Matterport3D</a> scenes under the <a href="https://matterport.com/legal/matterport-end-user-license-agreement-academic-use-model-data">Matterport Academic Use License</a>; no scene or dataset files are redistributed here.
</small>
