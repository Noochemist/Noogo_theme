# Markmap 可配置能力与 API

- **中文**：Markmap 可配置能力与 API
- **English**：Markmap Configurable Capabilities and API

## 定义

Markmap 由三个 npm 包构成，本项目仅本地打包其中两个：

- `markmap-lib`：`Transformer` 负责 Markdown → 树数据（依赖 markdown-it + markmap-html-parser）。
- `markmap-view`：`Markmap` 负责把树数据渲染为可交互 SVG（依赖 d3）。
- `markmap-common`：公共工具（`walkTree`、`loadCSS`/`loadJS`、`Hook`）。

`Transformer.transform(content)` 返回 `{ root, content, features, frontmatter, ... }`；**`Markmap.create` 需要的是其中的 `root` 节点**，不是整个返回对象（本主题已按此修复过空白渲染 Bug）。

## 要点

### 1. Markmap 渲染选项（markmap-view `defaultOptions`）

| 选项 | 默认值 | 含义 |
|---|---|---|
| `autoFit` | `false` | 数据变化时是否自动 `fit()` 适配视口 |
| `duration` | `500` | 过渡动画时长（ms） |
| `embedGlobalCSS` | `true` | 是否注入 markmap 全局 CSS（含 `svg[data-mm]` 基础样式） |
| `fitRatio` | `0.95` | `fit()` 时内容占视口的比例（留白边距） |
| `maxInitialScale` | `2` | `fit()` 允许的最大缩放倍数（内容过大时封顶） |
| `scrollForPan` | Mac 上 `true` | 是否用 `ctrl/cmd + 滚轮` 平移（否则仅滚轮缩放） |
| `initialExpandLevel` | `-1` | 初始展开层级：`-1` 全部展开、`0` 仅根、`n` 展开 n 层 |
| `zoom` | `true` | 是否启用滚轮/触控缩放 |
| `pan` | `true` | 是否启用拖拽平移 |
| `toggleRecursively` | `false` | 点击节点折叠/展开时是否递归作用于整棵子树 |
| `color` | 按路径取 category10 | 节点/连线配色，函数或颜色数组 |
| `lineWidth` | `1 + 3/2^depth` | 连线宽度，函数或 `[base, factor, exponent]` 数组 |
| `maxWidth` | `0`（不限制） | 节点最大宽度（px） |
| `nodeMinHeight` | `16` | 节点最小高度（px） |
| `paddingX` | `8` | 节点水平内边距（px） |
| `spacingHorizontal` | `80` | 节点水平间距（px） |
| `spacingVertical` | `5` | 节点垂直间距（px） |

选项派生（`deriveOptions`）：

- `color` 传数组：长度 1 视为统一色；长度 >1 用 `scaleOrdinal` 按节点 `state.path` 分配。
- `colorFreezeLevel`：把 `state.path` 截断到前 N 段后取色，使同一分支同一深度共用一色（冻结色阶）。
- `lineWidth` 传数组：按 `base + factor/exponent^depth` 生成随深度递减的线宽。

### 2. Markmap 实例方法

- `Markmap.create(svg, options?, data?)`（静态工厂）：创建并返回实例，传入数据时立即渲染。
- `setData(data, options?)`：替换整棵数据树（可同时覆盖选项）。
- `setOptions(options)`：合并覆盖渲染选项。
- `renderData(node?)`：重新布局渲染（可指定要高亮的节点）。
- `fit(maxScale?)`：按 `fitRatio` 缩放并平移，使当前可见内容适配视口（默认上限 `maxInitialScale`）。
- `rescale(scale)`：以视口中心为锚点缩放到指定倍数。
- `ensureVisible(node, padding?)`：平移使指定节点进入视口。
- `centerNode(node, padding?)`：平移使指定节点居中。
- `setHighlight(node)`：高亮指定节点。
- `toggleNode(node, recursive = false)`：切换节点折叠状态。
- `destroy()`：销毁实例、移除事件与 DOM 引用。

### 3. 折叠模型

- 节点折叠状态存于 `node.payload.fold`：`0` = 展开、`1` = 折叠、`2` = 递归折叠（内部用）。
- `initialExpandLevel` 在 `_initializeData` 时把 `depth >= level` 的节点设为折叠，实现「按层级展开」。
- 点击节点触发 `handleClick` → `toggleNode`；按住 `ctrl/cmd` 时反转 `toggleRecursively` 的语义。

### 4. markmap-lib 内置插件（Transformer 构造时默认加载）

| 插件 | 作用 |
|---|---|
| `pluginFrontmatter` | 解析 YAML front matter，把 `title` 写为根节点 `content` |
| `pluginHljs` | 代码块用 highlight.js 语法高亮 |
| `pluginKatex` | 用 KaTeX 渲染 `$...$` / `$$...$$` 数学公式 |
| `pluginNpmUrl` | 把 npm 包名转成指向 npmjs 的链接 |
| `pluginCheckbox` | 把 `- [ ]` / `- [x]` 渲染为 SVG 复选框 |
| `pluginSourceLines` | 为节点记录源码行号，支持源码↔节点定位 |

markdown-it 基础配置：`html: true`、`breaks: true`，并启用 `ins` / `mark` / `sub` / `sup` 扩展。插件产出的资源可通过 `getAssets()` / `getUsedAssets(features)` 获取（含 KaTeX / highlight.js 的 CSS/JS）。

### 5. markmap-common 工具

- `walkTree(root, callback)`：前序遍历整棵数据树，是批量设置 `payload.fold` 的基础。
- `loadCSS(url)` / `loadJS(url)`：动态注入样式/脚本。
- `Hook`：插件钩子系统（`parser` / `beforeParse` / `afterParse` / `retransform`）。

### 6. 视口与缩放（d3-zoom 封装）

- Markmap 内部用 d3 `zoom` 管理视口，SVG 内是一个 `<g>` 承载全部节点，通过 `transform` 平移/缩放。
- `fit()` 读取 SVG 的 `getBoundingClientRect()` 计算可用宽高，**因此 SVG 必须由 CSS 提供非零的 `width` 与 `height`**，否则 `fit()` 算出的缩放比会极小甚至为 0（这正是「视觉窗口偏小」的根因）。
- 复位视口可用 `fit()`（恢复到自动适配的默认视图）或 d3 `zoomIdentity`（回到原点 + 1.0 缩放）。

## 在本项目中的角色

作为思维导图短代码的渲染引擎，由 `assets/js/vendor/markmap-build.js` 本地打包并暴露 `window.markmap = { Transformer, Markmap }`，供 `features/mindmap.html` loader 按需注入使用。

## 选型理由

- 全控制（`Transformer` + `Markmap` 分离）可与主题既有的 katex/mermaid「按需 loader + 本地打包 vendor + 双路径渲染」范式对齐。
- 放弃 `markmap-autoloader`（自动渲染但无法按需注入、无法随 SPA 换页重渲染、暗色配色难注入）。
- 丰富的选项与实例方法（`fit` / `toggleNode` / `renderData` / `walkTree` / `payload.fold`）足以支撑逐图控制工具栏（全部收起 / 收起一级 / 复位 / 展开一级 / 展开全部）与全宽自适应的实现。

## 关联

- 关联术语：思维导图（Mind Map）、Markdown 嵌套列表、d3-zoom、折叠状态（payload.fold）
- 来源会话：26-1229-mindmap 控制按钮与全宽扩展