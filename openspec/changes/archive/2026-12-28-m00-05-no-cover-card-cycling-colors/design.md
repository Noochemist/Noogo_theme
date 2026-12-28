# Design

## Context

`.xhs-text-cover` 是无封面卡片的文字排版封面，浅色主题当前仅有单一蓝渐变 `linear-gradient(135deg,#a1c4fd,#c2e9fb)`，暗色主题固定深灰 `#262b33`（见 [xhs.css](file:///Users/schore/zscodes/Noogo_theme/HugoMedia/assets/css/styles/xhs.css#L620-L631)）。首页与 Section 页的 `.xhs-grid` 直接子元素只有 `.xhs-card`（由 `range $pager.Pages` + `card-xhs.html` 输出，见 [home-xhs.html](file:///Users/schore/zscodes/Noogo_theme/HugoMedia/layouts/_partials/home/home-xhs.html#L10-L15)、[section-xhs.html](file:///Users/schore/zscodes/Noogo_theme/HugoMedia/layouts/_partials/section/section-xhs.html#L13-L18)）。

## Goals / Non-Goals

**Goals:**

- 浅色主题下无封面卡片 5 色循环背景，纯 CSS 实现、零模板改动。
- 暗色主题维持统一深底，不循环。

**Non-Goals:**

- 不改动有封面卡片的渲染路径。
- 不引入 JS 或模板层索引计数。
- 不新增任何配置项或数据字段。

## Decisions

### 决策 1：纯 CSS `:nth-child` 而非模板层索引计数

`.xhs-grid` 直接子元素均为 `.xhs-card`，`:nth-child` 可直接按顺序定位。相比在 `range` 里传索引给卡片加类，纯 CSS 无需改动 home/section 列表模板与 `card-xhs.html`，无限滚动追加、分页、SPA 视图切换下循环自然延续，且选择器可精准覆盖默认蓝渐变。

### 决策 2：5 色而非 7 色

5 色相邻色相差异足够大、每块「色纸」辨识清晰，符合克制设计取向；7 色会让相邻色相趋同、网格显碎。

### 决策 3：暗色不循环，用 `:not([data-theme='dark'])` 限定循环色作用域

暗色主题保持统一深底 `#262b33`，避免多彩破坏暗色沉浸感。循环色规则统一加前缀 `:root:not([data-theme='dark'])`，与暗色规则 `:root[data-theme='dark'] .xhs-text-cover` 在属性选择器层面互斥——暗色下循环色规则直接不匹配，从而规避 `.xhs-grid > .xhs-card:nth-child(5n+k) .xhs-text-cover`（specificity 0,4,0）高于暗色规则（0,3,0）导致的误覆盖。`<html>` 初始无 `data-theme`（由 darkmode.js 运行时设置），故无 JS 时同样落入循环色，与现状的渐进增强一致；暗色规则维持现状不改。

### 决策 4：色值选用通透莫兰迪半透明渐变（Glassy Candy）

5 色采用低饱和莫兰迪色相——樱粉 / 天蓝 / 杏黄 / 薄荷绿 / 粉紫，相邻色相差异明显，135deg 线性渐变并加 0.76–0.80 半透明（rgba），呈现通透玻璃糖果质感，透出卡片底层：

1. 樱粉 `#ffb6c1 → #ffe0cc`（0.78）
2. 天蓝 `#a2d2ff → #bde0fe`（0.76）
3. 杏黄 `#ffd6a5 → #fff3b0`（0.80）
4. 薄荷绿 `#a8e6cf → #d4f3e2`（0.78）
5. 粉紫 `#cac3f8 → #f0d6f5`（0.76）

文字沿用现有 `var(--color-fg)` / `var(--color-fg-soft)` 深色，与各浅色底对比度 ≥ 4.5:1；半透明叠加在卡片底层上进一步柔化底色，不影响深色文字对比度。

## Risks / Trade-offs

- [`.xhs-grid` 子元素非全是卡片会导致 `nth-child` 错位] → 已确认子元素仅为 `.xhs-card`，且选择器限定 `.xhs-grid > .xhs-card:nth-child(5n+k)`，不误伤其他子元素。
- [未来新增色需改多条规则] → 色值集中在一处注释块，改动点明确。