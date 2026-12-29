# Design

## Context

本主题已建立 KaTeX / Mermaid 的「客户端渲染、按需加载」范式（见 `layouts/_partials/features/katex.html` 与 `mermaid.html`）：功能开关在 `hugo.toml` 的 `[params.features]`；vendor 产物放在 `assets/js/vendor/{name}-build.js`，由 Hugo `js.Build`（esbuild）从 `exampleSite/package.json` 的 npm 依赖本地打包并暴露 `window.*`；轻量 loader 置于 `<head>`（swup 容器 `#main-content` 之外），命中才动态 `appendChild` 注入，`onload` + `theme:content-replaced` 双路径渲染。思维导图属于同类能力，复用该范式即可，动机见 proposal.md - Why。

## Goals / Non-Goals

**Goals:**

- 以 Markdown 嵌套列表为源渲染可交互、可折叠思维导图，作者零新语法学习成本。
- 未命中页面零 vendor 注入，命中才加载，不拖累全站首屏。
- 与 SPA 换页、明暗主题正确协同。
- 思维导图占满正文内容区宽度；每个导图窗口内左下角内置无文字控制工具栏（全部收起 / 收起一级 / 复位 / 展开一级 / 展开全部）。

**Non-Goals:**

- 不做服务端预渲染 / 静态 SVG（保持客户端渲染，与 KaTeX/Mermaid 一致）。
- 不支持列表之外的复杂树语法（Markmap 以列表为树的语义为准）。
- 不做思维导图的编辑、导出或跨页持久化。
- 不做突破正文列的 full-bleed 全视口布局（思维导图仅占满正文内容区宽度）。

## Decisions

### D1：选用 markmap-lib + markmap-view（全控制），而非 markmap-autoloader

- **理由**：`markmap-lib` 的 `Transformer` 负责 Markdown → 树数据，`markmap-view` 的 `Markmap.create(svg, options, data)` 负责渲染。两者分开暴露到 `window.markmap` 后，loader 可精确控制「何时注入、何时渲染、传什么配色、如何防重」，与既有 katex/mermaid 的自控范式一致。
- **备选**：`markmap-autoloader` 一行引入即可自动渲染 `.markmap`，但无法在注入前做命中判据、无法随 SPA 换页重渲染、暗色配色难以注入，与既有 loader 架构不符，否决。

### D2：短代码用尖括号调用，内层保留原始 Markdown

- 短代码 `{{< mindmap >}}...{{< /mindmap >}}` 用尖括号分隔，`.Inner` 为未 markdownify 的原始文本；输出 `<div class="markmap"><script type="text/template">原始 Markdown</script></div>`，loader 读取 template 的 `textContent` 作为树源。
- **备选**：`{{% %}}` 百分号调用会把 `.Inner` 先渲染成 HTML，丢失嵌套列表语义，Markmap 无法解析，否决。

### D3：vendor 产物经 js.Build 本地打包并暴露 window.markmap

- 新增 `assets/js/vendor/markmap-build.js`：`import { Transformer } from 'markmap-lib'; import { Markmap } from 'markmap-view'; window.markmap = { Transformer, Markmap };`，loader 内以 `resources.Get` + `js.Build` 取 `RelPermalink`，与 mermaid-build.js / katex-build.js 一致。
- npm 依赖加在 `exampleSite/package.json`（katex/mermaid/swup 同处，Hugo js.Build 从站点根解析 node_modules），版本以实施时 npm 最新稳定版为准。

### D4：loader 复用「命中判据 + 动态注入 + 双路径 + 防重」骨架

- `hasMindmap()`：`#main-content` 内 `querySelector('.markmap')`。
- `load()`：`appendChild` 注入 `markmap-build.js`，`onload → render`、`onerror → loaded = false`。
- `render()`：遍历未加 `__rendered` 标记的 `.markmap`，读源 → `new Transformer().transform()` → `Markmap.create(svg, options, root)`，渲染后标记。
- `scan()`：`DOMContentLoaded` 首扫 + `theme:content-replaced` 随 SPA 换页重扫。
- 资源路径以 `{{ $js | safeJS }}` 单引号字面量输出（同 mermaid.html），避免 jsonify 双引号转义成 404。

### D5：明暗配色由 loader 按 data-theme 传入

- 渲染时读取 `<html data-theme>`，明/暗各传一套 `Markmap` 配色选项（节点/文字/连线颜色），暗色下不残留浅色默认配色；必要时从主题 CSS 变量取值。
- **备选**：依赖 Markmap 默认样式，暗色下可读性差，否决。

### D6：容器样式并入 shortcodes.css

- `.markmap` 设 `overflow: auto` 与 `svg` 宽度自适应，避免思维导图溢出内容区；沿用 `assets/css/features/shortcodes.css` 既有 shortcode 样式归口。

### D7：思维导图全宽自适应（正文内容区宽度）

- `.markmap svg` 由 `max-width: 100%` 改为 `width: 100%`，并加一个非零最小高度（如 `min-height: 400px`），使 Markmap `fit()` 读取到非零宽高、按正文内容区宽度计算缩放；`paddingX: 0` 让内容更贴满。
- **根因**：`fit()` 依赖 SVG 的 `getBoundingClientRect()` 计算可用宽高；仅 `max-width: 100%` 而无 `width: 100%` 时 SVG 按浏览器默认宽度（约 300px）渲染，导图被缩得偏小。
- **备选**：full-bleed 突破正文列铺满视口，需负 margin，与「正文全宽」需求不符，否决。

### D8：逐图内置控制工具栏（无文字、无 i18n）

- loader 在每个 `.markmap` 容器内渲染 SVG 后，向该容器追加一个 `.markmap-toolbar`；`.markmap` 设 `position: relative`，工具栏 `position: absolute; left: 8px; bottom: 8px`，位于导图窗口内左下角、紧贴底边。
- 5 个按钮用内联 SVG 图标（双左箭头 / 左箭头 / 圆内一点 / 右箭头 / 双右箭头），`currentColor` 继承主题配色；**不含任何文字**，不产生 i18n 键。
- 每个工具栏只作用于其所在容器的那个 Markmap 实例（闭包捕获 `mm`），而非页面全局；逐图一份。

### D9：折叠/展开语义（按层级，无状态计数器）

- 全部收起：`walkTree` 遍历所有带子节点的非根节点设 `payload.fold = 1`，再 `renderData()`。
- 收起一级：折叠「当前已展开的最深一层」（取非折叠且有子节点的最大 `state.depth`，折叠该层）。
- 展开一级：展开「当前已折叠的最浅一层」（取已折叠且有子节点的最小 `state.depth`，展开该层）。
- 全部展开：`walkTree` 遍历所有节点设 `payload.fold = 0`，再 `renderData()`。
- 按层级而非维护 level 计数器，天然适配任意当前状态。

### D10：复位语义 = `fit()`

- 「复位」调用 `fit()`，恢复刚加载时的自动适配视图（居中、按 `fitRatio` 缩放）。
- **备选**：d3 `zoomIdentity` 回原点 + 1.0 缩放，但非用户感知的「原始位置」，否决。

## Risks / Trade-offs

- [Markmap 依赖 d3 等，打包体积偏大] → 命中才注入、未命中零开销；体积问题由按需 loader 天然缓解。
- [短代码内层原始 Markdown 含 Hugo 特殊字符或嵌套短代码] → 用 `<script type="text/template">` 包裹 + 尖括号调用避免 markdownify；文档明确「mindmap 内勿嵌套其它短代码」。
- [暗色配色与主题变量耦合，主题扩展时需维护两套配色] → 集中于 loader 一处，按 data-theme 显式传入，降低散落风险。
- [工具栏覆盖导图左下角内容] → 工具栏小尺寸、位于容器内边距处，用户可缩放平移避开；必要时悬停加深背景。
- [SPA 换页旧节点残留] → `.markmap` 容器随 `#main-content` 被 swup 整体替换，无需手动清理；loader 仅对新容器渲染并加标记。

## Open Questions

- markmap 具体版本号（markmap-lib / markmap-view）以实施时 npm 最新稳定版为准，不影响 spec 与任务拆分。