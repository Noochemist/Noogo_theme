# Tasks

## 1. 依赖与功能开关

- [x] 1.1 在 `exampleSite/package.json` 的 `dependencies` 增加 `markmap-lib` 与 `markmap-view`，执行 `cd HugoMedia/exampleSite && npm install`，验证安装成功且 `node_modules` 下存在两个包
- [x] 1.2 在 `HugoMedia/hugo.toml` 的 `[params.features]` 增加 `mindmap = true`（与 math/mermaid 同级），执行 `cd HugoMedia/exampleSite && npm run build`，验证构建不报错

## 2. 短代码与容器样式

- [x] 2.1 新增 `HugoMedia/layouts/_shortcodes/mindmap.html`（尖括号调用，输出 `.markmap` 容器 + `<script type="text/template">` 包裹的原始 Markdown），在示例文章临时插入 `{{< mindmap >}}` 后构建，验证输出 `.markmap` 容器且内层 Markdown 未被 markdownify
- [x] 2.2 在 `HugoMedia/assets/css/features/shortcodes.css` 增加 `.markmap` 容器与内部 svg 的自适应/溢出样式，验证示例页思维导图不溢出内容区

## 3. vendor 打包入口

- [x] 3.1 新增 `HugoMedia/assets/js/vendor/markmap-build.js`（import Transformer/Markmap 并暴露 `window.markmap`），执行构建验证 `js.Build` 产出资源且 `window.markmap.Transformer` / `window.markmap.Markmap` 可用

## 4. loader 与注册

- [x] 4.1 新增 `HugoMedia/layouts/_partials/features/mindmap.html` loader（命中判据 `.markmap`、动态注入、`onload` + `theme:content-replaced` 双路径、`loaded` 防重、`onerror` 复位、`safeJS` 单引号路径、按 `data-theme` 传入明暗配色），验证命中页注入 markmap-build.js、未命中页零注入
- [x] 4.2 在 `HugoMedia/layouts/_partials/head.html` 的 katex/mermaid 同级注册 `{{ partial "features/mindmap.html" . }}`，验证构建后 `<head>` 输出 loader 脚本

## 5. 示例与里程碑登记

- [x] 5.1 在 `exampleSite/content/zh-hans/posts/` 下新增一篇 Markdown 思维导图示例文章（含 mindmap 短代码与嵌套列表示例），验证示例页渲染出可交互思维导图 SVG
- [x] 5.2 在 `.project-flow/01-planning/milestones.md` 登记 `m00-06` 迭代，验证里程碑记录与变更目录名一致

## 6. 集成验证

- [x] 6.1 全量构建（`cd HugoMedia/exampleSite && npm run build`）后逐项验证：命中页注入 markmap-build.js 并渲染 SVG、SPA 换页重渲染、暗色主题配色可读、未命中页无 vendor 注入

## 7. 全宽自适应与控制工具栏（扩展）

- [x] 7.1 在 `HugoMedia/assets/css/features/shortcodes.css` 将 `.markmap svg` 改为 `width: 100%` + 非零最小高度、`.markmap` 增加 `position: relative`，并新增 `.markmap-toolbar`（左下角绝对定位）与 5 个图标按钮样式；验证思维导图占满正文内容区宽度
- [x] 7.2 在 `HugoMedia/layouts/_partials/features/mindmap.html` loader 渲染每个 `.markmap` 后向其容器注入逐图工具栏（5 个内联 SVG 图标按钮、`currentColor`、无文字），并保存 `box.__markmap` 实例供按钮调用；验证每个导图各出现一份工具栏
- [x] 7.3 实现 5 个按钮动作：全部收起 / 收起一级 / 复位（`fit()`）/ 展开一级 / 展开全部（基于 `walkTree` + `payload.fold` + `renderData`）；验证各动作语义正确
- [x] 7.4 验证工具栏在 SPA 换页（新旧容器各自渲染/替换）、明暗主题（`currentColor` 随主题切换）、多导图页（各图独立控制）下均正常
- [x] 7.5 将 markmap 可配置能力与 API 调查结论写入 `.project-flow/10-knowledge/technologies/markmap-capabilities-and-api.md` 并登记 `.project-flow/10-knowledge/kn-index.md`