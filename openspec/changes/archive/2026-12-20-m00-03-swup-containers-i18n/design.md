# Design

## Context

swup 的 `containers` 需与 `[data-lang-switch]` 的实际渲染条件对齐。`lang-switch.html` 仅在 `and site.Params.features.i18n (gt (len hugo.Sites) 1)` 为真时输出 `[data-lang-switch]` 根元素；i18n 关闭时该容器全程缺失。动机详见 proposal.md - Why。

## Goals / Non-Goals

**Goals:**

- 让 swup 的 `containers` 严格匹配 `[data-lang-switch]` 的渲染条件，消除「容器不匹配 → 导航失败 → 原生兜底半替换」的异常。

**Non-Goals:**

- 不改变 i18n 功能本身行为；不调整 swup 的 `ignore`、插件、动画等其他配置；不重构 `lang-switch.html` 的渲染条件。

## Decisions

**决策 1：经 js.Build `params` 注入开关，而非运行时 DOM 检测。**

- 方案 A（选定）：`head/js.html` 计算 `$hasLangSwitch := and site.Params.features.i18n (gt (len hugo.Sites) 1)`，通过 `merge $jsOpts (dict "params" (dict "hasLangSwitch" $hasLangSwitch))` 传给 `js.Build`；`swup-loader.js` 读取 `@params` 决定容器列表。
  - 理由：构建时即确定，与 `lang-switch.html` 的模板条件逐字对齐；`@params` 为 Hugo js.Build 内建，esbuild 会对布尔值做常量折叠，无运行时开销。
- 方案 B（备选）：`swup-loader.js` 在运行时 `document.querySelector('[data-lang-switch]')` 判断容器是否存在。
  - 否决理由：依赖 DOM 就绪时序；swup 构造函数在页面早期执行，此时若 DOM 未就绪会误判，可靠性低于构建时注入。

## Risks / Trade-offs

- [风险] `js.html` 与 `lang-switch.html` 的条件表达式分处两文件，后续各自改动可能再次不一致 → 缓解：两处条件保持逐字一致；如需更彻底，后续可将条件抽为共享 partial（本次不做，避免扩大改动范围）。