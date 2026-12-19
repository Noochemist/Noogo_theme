# Design

## Context

分享卡片「更多」按钮现状：`layouts/_partials/features/share.html` 中的 `data-share-native` 按钮，由 `assets/js/features/share.js` 的 `onNativeShare()` 处理——支持 Web Share API 时调系统分享，否则降级复制链接。SPA 下顶层导航（含分享按钮与卡片）常驻不重挂，动作必须与当前 URL 解耦、运行时组装（见 `agent_lessons` LESSON-0002）。项目已存在 `assets/css/features/print.css`（Phase 3 打印友好样式，当前隐藏外围元素并全量展开正文）。

需求约束：产出**文字形式** PDF（矢量、可选中、可搜索），因此排除基于 HTML canvas 截图的图片型方案（html2pdf.js）。

## Goals / Non-Goals

**Goals:**
- 将「更多」（系统分享）替换为「下载」按钮，语义、文案属性更新为下载 PDF。
- 点击调用浏览器原生打印（`window.print()`），由打印对话框承担「另存为 PDF」。
- 复用并增强 `print.css`，保证打印版式为干净的文章正文。
- 保持 SPA 下按钮常驻可用、动作与当前文章动态匹配。

**Non-Goals:**
- 不引入任何第三方 PDF 库（包括 html2pdf.js / jsPDF）。
- 不实现「静默一键落盘 .pdf」（浏览器不做自动保存路径，跨浏览器无此能力）。
- 不改变分享卡片的平台分享、复制降级、卡片显隐等其他行为。

## Decisions

### D1：按钮动作从「系统分享」改为「原生打印」

将 `data-share-native` 按钮改为 `data-share-download`，点击动作从 `onNativeShare()` 替换为 `onDownloadPdf()`（内部调用 `window.print()`）。

- **选择理由**：`window.print()` 是唯一无需依赖即可输出文字型 PDF 的浏览器原生路径；产出为矢量文本，天然满足「文字形式」要求。
- **替代方案**：html2pdf.js（图片型，不符合文字形式约束，排除）；jsPDF 程序化排版（需嵌入中文字体、逐元素处理复杂文章结构，维护成本高，排除）；构建期 Playwright 批量生成 PDF（引入 CI 构建链，超出纯静态主题现状，排除）。
- **注意**：Safari/Firefox 无 `beforeprint` 前直接注入打印窗口的一致性；统一采用当前页面 `window.print()` + `print.css` 特化版式，保证跨浏览器一致。

### D2：打印版式通过 `@media print` 收敛

在现有 `print.css` 基础上补齐：分享卡片及触发按钮隐藏、`@page` 边距设置、卡片/代码块/引用块 `break-inside: avoid`、相对链接不展开完整 URL（正文内链接可选中但保持简洁）。

- **选择理由**：现有文件已是打印友好样式的唯一入口，扩展成本最低；打印样式随 CSS 打包，一键复用现有 asset pipeline。

### D3：i18n 文案键新增

新增 `shareDownload` 键（默认「下载」）到 `i18n/*.toml` 5 语言文件，按钮 `aria-label`、`title`、可见文案统一引用。

- **选择理由**：多语言站点，按钮文案必须各语言一致可用；复用 `i18n` 能力规格既有机制。

## Risks / Trade-offs

- [打印后偶发空白页] → 在 `print.css` 中对正文容器显式设置高度/溢出处理，并测试主流浏览器。
- [用户期望"一键落盘"而实际需经打印对话框] → 按钮可见文案用「下载 PDF」，aria-label 提示「在打印对话框中选择另存为 PDF」，文档与验收用例明确该交互。
- [SPA 换页后动作取不到当前文章正文] → 复用 `refresh()` 在每次 `theme:content-replaced` 后刷新；打印对象是当前文档（swup 已替换 `#main-content`），`window.print()` 打印的即当前文章页，无需额外处理 URL。
- [代码块/公式打印换页错乱] → `break-inside: avoid` 并保留代码块背景不打印（`-webkit-print-color-adjust: exact` 按需）。