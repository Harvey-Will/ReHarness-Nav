<div align="center">

# ReHarness-Nav

*Frozen Models. Evolving Harnesses.*

**Recursive Self-Improvement of Executable Navigation Harnesses for Frozen VLMs**

Hewei Zhang

English · [简体中文](README_CN.md)

*Paper and code coming soon.*

</div>

---

**ReHarness-Nav** is a recursive self-improvement framework for vision-and-language navigation. With model weights frozen and per-episode interaction budgets fixed, agents use their own execution experience to evolve the shared harness connecting spatial perception, route decisions, and physical motion.

<p align="center">
  <a href="assets/overview.png">
    <img src="assets/overview.png" alt="ReHarness-Nav overview comparing navigation performance, six-round harness evolution on OpenNav-100, and cross-model deployment" width="100%">
  </a>
</p>

*Figure 1. Frozen models, evolving harnesses. Across six RSI rounds on OpenNav-100, DeepSeek’s success rate rises from 22% to 53%. The same evolved harness achieves 84% success with GPT-6.3 Astra High.*

## Summary

We evaluate harness evolution with **DeepSeek-V4.1-Flash-1017** on OpenNav-100, a subset of R2R-CE used as our development set:

- **Reasoning off (4 rounds)** — SR increases from **22% to 41%**, and SPL from **19.05% to 32.60%**.
- **High reasoning (+2 rounds)** — SR reaches **53%**, with **41.46% SPL**.
- **Cross-model deployment** — The same harness achieves **84% SR** and **73.33% SPL** with **GPT-6.3 Astra High**.

## Release

Following the preprint release, we will progressively publish the ReHarness-Nav framework, the initial navigation harness H0, example configurations, and tools for evaluation, replay, and analysis.

---

<small>
Baseline results in the right panel of Figure 1 are drawn from <a href="https://arxiv.org/html/2611.39306v1#S4.T2">RecurNav (Table 2)</a>, where <code>(r)</code> denotes reproductions by its authors. Evaluations use <a href="https://github.com/jacobkrantz/VLN-CE">R2R-CE</a> (<a href="https://github.com/YanyuanQiao/Open-Nav">OpenNav-100</a>) in Habitat on <a href="https://niessner.github.io/Matterport/">Matterport3D</a> scenes under the <a href="https://matterport.com/legal/matterport-end-user-license-agreement-academic-use-model-data">Matterport Academic Use License</a>; no scene or dataset files are redistributed here.
</small>
