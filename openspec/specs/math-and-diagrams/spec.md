# math-and-diagrams Specification

## Purpose

定义 KaTeX 公式与 Mermaid 图表的按需渲染行为：容器外轻量 loader 检测页面是否含公式/图表，命中才动态注入本地打包的 vendor 资源，通过 script onload 与 `theme:content-replaced` 双路径渲染，兼顾 SPA 换页与加载体积。

## Requirements

### Requirement: 导航栏按需 loader

主题必须提供 `features/katex.html` 与 `features/mermaid.html` 轻量 loader（置于 `<head>`，约 1KB 内联），分别以 `#main-content` 文本含 `$$` 和存在 `.highlight[data-lang="mermaid"]` 为命中判据；未命中页面不得注入任何 vendor 资源。

#### Scenario: 无公式页不注入公式资源

- GIVEN 页面正文不含 `$$`
- WHEN 页面加载 loader
- THEN 不注入 `katex-build.js` 等 vendor 资源，静态引用计数为 0

#### Scenario: 含图表页注入 mermaid

- GIVEN 正文存在 `.highlight[data-lang="mermaid"]`
- WHEN 页面加载 loader
- THEN 动态注入 `mermaid-build.js` 并触发渲染

### Requirement: 双路径渲染与防重

loader 注入的 vendor 资源必须在脚本 `onload`（首载）与 `theme:content-replaced`（SPA 换页）两条路径触发渲染；`loaded` 标记防重复注入，`onerror` 复位允许重试。

#### Scenario: SPA 进入含公式页渲染

- GIVEN 从首页 SPA 进入含公式文章页
- WHEN 容器替换完成触发 `theme:content-replaced`
- THEN 命中检测后动态注入并渲染公式

#### Scenario: 重复进入不重复注入

- GIVEN 同一 loader 已注入某 vendor 资源
- WHEN 再次触发加载
- THEN 因 `loaded` 标记存在而跳过重复注入

### Requirement: 资源路径安全注入

loader 内联脚本中的资源路径必须以 `{{ $p | safeJS }}` 单引号字面量输出，不得经 `jsonify` 后包双引号，避免引号转义生成 404 路径。

#### Scenario: 单引号字面量路径可解析

- GIVEN loader 内以 `safeJS` 输出资源路径
- WHEN 页面加载执行 loader
- THEN 注入的 `<script>/<link>` src/href 解析为有效资源且加载成功