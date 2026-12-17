# Tasks

## 1. 规格与工件创建

- [x] 1.1 创建 `proposal.md`，明确基线变更动机、变更范围、能力清单与影响面；验证文件存在于 `openspec/changes/m00-hugomedia-baseline/proposal.md`
- [x] 1.2 创建 `design.md`，记录能力边界划分与规格事实来源等变更级决策；验证文件存在且含 Goals/Decisions 小节
- [x] 1.3 创建 `specs/style-system/spec.md`，固化多风格模板分发回退与 CSS 变量层级契约；验证文件含 Purpose 与全部 Requirement + Scenario
- [x] 1.4 创建 `specs/spa-navigation/spec.md`，固化 swup 容器契约与 `theme:content-replaced` 重挂广播；验证文件含 Purpose 与全部 Requirement + Scenario
- [x] 1.5 创建 `specs/i18n/spec.md`，固化 5 语配置与语言切换三级解析；验证文件含 Purpose 与全部 Requirement + Scenario
- [x] 1.6 创建 `specs/search/spec.md`，固化 Pagefind 索引、跨页高亮与 `?kw=` 清理；验证文件含 Purpose 与全部 Requirement + Scenario
- [x] 1.7 创建 `specs/infinite-scroll/spec.md`，固化双向无限滚动与存活断言范式；验证文件含 Purpose 与全部 Requirement + Scenario
- [x] 1.8 创建 `specs/comments/spec.md`，固化评论挂载点与各 provider 生命周期；验证文件含 Purpose 与全部 Requirement + Scenario
- [x] 1.9 创建 `specs/math-and-diagrams/spec.md`，固化 KaTeX/Mermaid 按需 loader 双路径渲染；验证文件含 Purpose 与全部 Requirement + Scenario
- [x] 1.10 创建 `tasks.md`（本文件），按依赖排序登记全部任务并给出验证方式

## 2. 校验与收尾

- [x] 2.1 运行 `openspec validate --change m00-hugomedia-baseline`，确认无 error（warning 需人工审视）
- [x] 2.2 运行 `openspec status --change m00-hugomedia-baseline`，确认 4 个工件（proposal/specs/design/tasks）齐备
- [x] 2.3 复核规格内容与 `research.implement.md`、`agent_lessons/` 既有经验一致，无编造行为；抽查 2–3 个能力文件对照代码路径

## Workflow follow-up

- 评审通过后按流程 `openspec apply` 并勾选 tasks；基线规格归档到 `openspec/specs/` 主规格。
- 归档后更新 `.project-flow/01-planning/milestones.md` 与 `roadmap.md` 中 M00 的状态与完成日期。