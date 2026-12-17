# Proposal

## Why

本项目已按 `.prompt/scheming/research.implement.md` 完成 Phase 0–3（基础设施、五风格 CSS 预置、swup SPA、多语言、搜索、双向无限滚动、第三方评论、KaTeX/Mermaid 按需渲染等，30+ 轮迭代），但 `openspec/` 尚无任何规格与变更记录。双管理机制正式接管时，需要把已实现行为固化为规格基线，供后续 `m01-style-template-wiring`、`m02-style-verification`、`m03-testing-and-docs` 引用与演进。

## What Changes

- 建立首个 OpenSpec 基线变更 `m00-hugomedia-baseline`，固化 Phase 0–3 已实现且已验证的行为规格，**不改变任何代码行为**。
- 新增能力规格：

  - `style-system`：五风格 CSS 变量与模板分发、xhs 接线、未接线风格回退 xhs 的契约。
  - `spa-navigation`：swup v4 无缝换页、容器契约与 `theme:content-replaced` 统一重挂信号。
  - `i18n`：5 语多语言、语言切换器、目标链接三级解析。
  - `search`：Pagefind 全文搜索、跨页关键词高亮与 `?kw=` 参数清理。
  - `infinite-scroll`：列表页双向无限滚动、滚动偏移补偿与并发锁。
  - `comments`：第三方评论系统「挂载点 + 常驻注入」与各 provider 生命周期。
  - `math-and-diagrams`：KaTeX/Mermaid 按需 loader 与 SPA 双路径渲染。

- 规格以 `research.implement.md`、`hugo_coding_conventions.md`、`swup.knowhow.md` 及 `agent_lessons/` 既有经验为事实来源；每个能力与已实现代码路径建立对应关系。

## Capabilities

### New Capabilities

- `style-system`: 多风格主题切换机制（CSS 变量、模板分发、回退契约）
- `spa-navigation`: 基于 swup v4 的无缝页面切换行为
- `i18n`: 5 语多语言支持、语言切换与目标解析
- `search`: Pagefind 全文搜索与跨页高亮
- `infinite-scroll`: 列表页上下双向无限滚动
- `comments`: 第三方评论系统挂载与生命周期管理
- `math-and-diagrams`: KaTeX/Mermaid 按需渲染

### Modified Capabilities

（无，本项目为首次规格化，`openspec/specs/` 当前为空。）

## Impact

- **代码**：无改动。本变更纯规格层，仅新增 `openspec/changes/m00-hugomedia-baseline/` 下工件。
- **依赖**：无新增。
- **关联**：对应 `.project-flow/01-planning/roadmap.md` 与 `milestones.md` 的 M00 阶段；衔接 `research.implement.md` 与 `agent_lessons/` 经验库。