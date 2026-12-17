# Design

## Context

见 `proposal.md` — Why。本项目已完成 Phase 0–3 实现（30+ 轮迭代），本变更不触碰任何运行时代码，只把已验证行为固化为 OpenSpec 规格。事实来源为 `.prompt/scheming/research.implement.md`、`hugo_coding_conventions.md`、`swup.knowhow.md` 与 `.project-flow/agent_lessons/` 经验库。

## Goals / Non-Goals

- **Goals**
  - 为已实现的关键行为建立第一版能力规格（7 个能力）。
  - 让规格与现有代码路径一一对应，成为后续 m01/m02/m03 变更的基线参照。
  - 保证 `openspec validate` 通过、可正常归档。
- **Non-Goals**
  - 不改变或要求改变任何代码行为。
  - 不为尚未实现的行为（如其余 4 风格接线）编造规格。
  - 不做测试体系与文档正式化（属 m03）。

## Decisions

- **能力边界划分**：按「稳定可演进的行为」而非「本次工作项」划分。`style-system`（多风格机制）、`spa-navigation`（swup 契约）、`i18n`（多语言）、`search`（Pagefind）、`infinite-scroll`、`comments`、`math-and-diagrams` 各自拥有可独立演进的边界，避免 `theme-core` 之类的兜底宽口径。替代方案「按 Phase 划分能力（spa/search/... 各自开文件）」被否决：Phase 是计划概念，能力应承载长期行为需求。
- **规格内容选取**：以已验证事实为准，每条 Requirement 至少一个实证场景（WHEN/THEN）；明确标记「容器外 + 动态注入」「isConnected 存活断言」等经验沉淀结论，防止后续变更退回归式。
- **语言**：按 `openspec/config.yaml` 约定，文件名英文、内容中文。
- **能力路径**：与主题功能命名对齐（kebab-case），直接放在 `specs/<capability>/spec.md` 平铺，不引入额外层级（当前规格规模小，扁平检索更直接）。

## Risks / Trade-offs

- [规格与代码可能漂移] → 归档后 m01+ 变更每次改动对应能力时，以 `research.implement.md` 与构建产物核对；漂移时通过正常变更流程修正规格，不静默覆盖。
- [基线规格粒度偏粗，遗漏次要行为] → 本变更只固化 7 个核心能力；次要行为（如打印、暗色模式、面包屑）待对应功能被改动或纳入专门变更时再补，避免为规格而规格。
- [`skip_specs` 未被使用] → 本变更确实声明了能力（行为基线），符合不设该标记的条件；若评审认为基线无需规格，可回退为纯文档并在 `.openspec.yaml` 加 `skip_specs: true`。

## Migration Plan

无运行时代码，不存在部署与回滚。归档流程：`openspec apply` 勾选 tasks → 验证 → `openspec archive m00-hugomedia-baseline` 同步 `openspec/specs/` 主规格 → 更新 `milestones.md`/`roadmap.md` 状态。

## Open Questions

无。