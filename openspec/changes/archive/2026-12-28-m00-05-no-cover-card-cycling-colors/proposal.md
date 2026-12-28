# Proposal

## Why

无封面文章在首页与 Section 列表的卡片上回退为「大标题 + 居中节选」的文字排版封面（`.xhs-text-cover`）。该封面当前只有一种固定背景：浅色主题为单一蓝渐变 `linear-gradient(135deg,#a1c4fd,#c2e9fb)`，暗色主题为固定深灰 `#262b33`。网格中所有无封面卡片背景完全相同、连成一片，视觉单调、缺乏辨识度。

## What Changes

为无封面卡片的文字排版封面引入 5 色循环背景：

- 浅色主题：5 种低饱和浅色渐变，按卡片在网格中的顺序循环（`135deg` 渐变，深色文字保持高对比可读）。
- 暗色主题：保持不变，统一深底 `#262b33`，不循环。
- 实现采用纯 CSS `:nth-child` 选择器，零模板改动、无限滚动/分页自然续循环、SPA 视图切换无需 JS。

## Capabilities

### New Capabilities

- `card-cover-placeholder`: 无封面文章卡片占位封面（文字排版封面）的视觉规格——循环色背景、暗色处理与可读性约束。

### Modified Capabilities

（无）

## Impact

- `HugoMedia/assets/css/styles/xhs.css`：为 `.xhs-text-cover` 新增 5 条 `:nth-child` 循环色规则（浅色主题），暗色主题规则保持现状。
- 无模板、无 JS、无数据层改动。