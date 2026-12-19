# Proposal

## Why

文章页分享卡片上的「更多」按钮目前调用 Web Share API（系统分享），在桌面端/非安全上下文下体验割裂（降级为复制链接）。用户希望将其改为「下载」动作，提供「一键把文章保存为 PDF」的能力，满足离线收藏、存档分享的诉求。

要求以**文字形式**生成 PDF（矢量文本、可选中、可搜索），而非图片型位图 PDF。

## What Changes

- 将分享卡片中的「更多」（系统分享）按钮改为「下载」按钮：
  - 按钮语义与文案由「系统分享」变为「下载 PDF」；
  - 点击后通过浏览器原生打印能力生成 PDF（`window.print()`），用户在打印对话框选择「另存为 PDF」；
  - 按钮仅文章页展示，行为不依赖第三方库。
- 复用并增强现有打印样式，确保打印输出为干净的文章正文排版。
- 分享卡片其余能力（平台分享、复制链接、卡片显隐）保持不变。

## Capabilities

### New Capabilities
- `share-card`: 文章页分享卡片交互行为——顶栏触发按钮、平台分享列表、复制链接降级、关于「下载 PDF」的语义化按钮与原生打印调用。作为分享卡片长期演进的能力归属。

### Modified Capabilities
无（现有 specs 未覆盖分享卡片行为，不构成规格级修改）。

## Impact

- 代码：`HugoMedia/layouts/_partials/features/share.html`（按钮替换）、`HugoMedia/assets/js/features/share.js`（事件动作替换）、`HugoMedia/assets/css/features/share.css`（按钮样式微调）、`HugoMedia/assets/css/features/print.css`（打印版式增强）、`HugoMedia/i18n/*.toml`（5 语言「下载 PDF」文案键）。
- 依赖：无新增第三方库；仅使用浏览器原生打印能力（Web Platform API）。
- 兼容性：`download` 属性不需要；SPA（swup）下按钮常驻，动作与当前 URL 解耦。