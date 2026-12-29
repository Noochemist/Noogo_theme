# Proposal

## Why

博客文章常需要表达层级结构（大纲、知识树、概念分解、决策树等）。现有 Mermaid 适合流程图/时序图，但对「Markdown 嵌套列表 → 思维导图」这一高频需求没有直接支持。

Markmap 能把 Markdown 的无序/有序嵌套列表直接渲染为可交互、可折叠的思维导图，作者无需学习新语法，沿用 Markdown 列表即可产出思维导图。本主题已建立 KaTeX / Mermaid 的「轻量 loader 按需注入本地打包产物」范式，思维导图作为同类「客户端渲染、按需加载」能力可以完全复用该范式，不增加全站加载负担，并在 SPA 换页与明暗主题下正确工作。

## What Changes

- 新增 `mindmap` 短代码：以 Markdown 嵌套列表为输入，输出思维导图容器。
- 新增本地打包的 markmap vendor 产物（markmap-lib + markmap-view，经 `js.Build` 打包，替代 CDN），并暴露 `window.markmap` 供 loader 使用。
- 新增 `features/mindmap.html` 轻量 loader（置于 `<head>`），检测到思维导图容器才动态注入 vendor 资源；复用「DOMContentLoaded 首扫 + `theme:content-replaced` SPA 换页重扫」双路径渲染与防重机制。
- `hugo.toml` 新增 `features.mindmap` 功能开关；`exampleSite/package.json` 新增 markmap 依赖。
- 思维导图配色随 `data-theme` 明暗主题切换。
- `.markmap` 容器与内部 SVG 全宽自适应（`width: 100%` + 最小高度），思维导图占满正文内容区宽度，修复「视觉窗口偏小」。
- 每个思维导图在其窗口内左下角（紧贴底边）内置一个 5 按钮纯图标控制工具栏（全部收起 / 收起一级 / 复位 / 展开一级 / 展开全部），仅图标无文字、不引入 i18n，逐图一份、仅作用于所在导图。

## Capabilities

### New Capabilities

- `mind-map`：将 Markdown 嵌套列表渲染为可交互思维导图的按需加载与渲染行为（短代码容器、loader 检测注入、双路径渲染、明暗配色、全宽自适应、逐图内置控制工具栏）。

### Modified Capabilities

（无）

## Impact

- `HugoMedia/layouts/_shortcodes/mindmap.html`（新增）
- `HugoMedia/layouts/_partials/features/mindmap.html`（新增 loader，含逐图控制工具栏注入）
- `HugoMedia/layouts/_partials/head.html`（注册 loader）
- `HugoMedia/assets/js/vendor/markmap-build.js`（新增）
- `HugoMedia/assets/css/features/shortcodes.css`（思维导图全宽自适应 + 控制工具栏样式）
- `HugoMedia/hugo.toml`（`features.mindmap` 开关）
- `HugoMedia/exampleSite/package.json`（markmap-lib / markmap-view 依赖）
- `HugoMedia/exampleSite/content/{lang}/posts/media-and-shortcodes.md`（补充用法说明）
- `.project-flow/01-planning/milestones.md`（登记 `m00-06` 迭代）