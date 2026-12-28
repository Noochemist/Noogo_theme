# Tasks

## 1. 实现循环色规则

- [x] 1.1 在 `HugoMedia/assets/css/styles/xhs.css` 的 `.xhs-text-cover` 规则后追加 5 条带 `:root:not([data-theme='dark'])` 前缀的 `.xhs-grid > .xhs-card:nth-child(5n+k) .xhs-text-cover` 循环渐变规则（蓝 `#a1c4fd→#c2e9fb`、樱粉 `#ffb6c1→#ffd9c9`、杏橙 `#ffe0b3→#ffc9a3`、青绿 `#a8e6cf→#b8e8f0`、藤紫 `#d4c5f9→#c7d2fe`），保留 `.xhs-text-cover` 默认蓝渐变作兜底；确认暗色规则 `:root[data-theme='dark'] .xhs-text-cover { background:#262b33 }` 位于其后且未被误覆盖

## 2. 构建与行为验证

- [x] 2.1 在项目根执行 `hugo --source exampleSite`，确认构建无报错且编译后 CSS 产物包含 5 条循环色规则
- [x] 2.2 在 `exampleSite` 下 `hugo server` 预览首页与 Section 页：浅色主题下无封面卡片背景按 5 色循环、标题与节选文字清晰可读；切换暗色后背景统一深底不循环