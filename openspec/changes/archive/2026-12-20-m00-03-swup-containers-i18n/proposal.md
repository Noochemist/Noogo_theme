# Proposal

## Why

当 `site.Params.features.i18n = false` 时，页面返回上一页出现异常：浏览器历史回退仍停留在文章页，但上一页的残片内容（如首页左侧导航栏目录）若隐若现、可被点击。

根因是 swup 的 `containers` 被硬编码为 `['#main-content', '[data-lang-switch]']`，而 `[data-lang-switch]` 容器仅在「i18n 开启 且 站点语言数 > 1」时由 `lang-switch.html` 渲染。i18n 关闭时该容器全程缺失，swup 的 `replaceContent` 因「容器不匹配」返回 `false`，`renderPage` 随即判定导航失败并退化到原生导航兜底，DOM 半替换，于是出现「停留在文章页 + 上一页残片若隐若现」的异常。

i18n 开启时容器齐全，因此问题只在 i18n 关闭时暴露。

## What Changes

swup 的 `containers` 不再硬编码，改为随 i18n 开关动态收敛：

- `layouts/_partials/head/js.html`：经 `js.Build` 的 `params` 注入 `hasLangSwitch` 布尔值，其条件与 `lang-switch.html` 的渲染条件严格一致（`and site.Params.features.i18n (gt (len hugo.Sites) 1)`）。
- `assets/js/spa/swup-loader.js`：读取 `@params`，按 `hasLangSwitch` 决定容器列表——开启时为 `['#main-content', '[data-lang-switch]']`，关闭时为 `['#main-content']`。

修复后 i18n=false 时返回上一页正常、无残片残留；i18n=true 时行为保持不变。

## Capabilities

### New Capabilities

（无）

### Modified Capabilities

- `spa-navigation`: 「切换容器声明」需求变化——swup 的 `containers` 随 i18n 开关动态收敛，i18n 关闭时仅声明 `#main-content`，不再固定包含 `[data-lang-switch]`。

## Impact

- 代码：`HugoMedia/assets/js/spa/swup-loader.js`、`HugoMedia/layouts/_partials/head/js.html`
- 行为：i18n=true 时容器列表与之前一致（无回归）；i18n=false 时 swup 仅替换 `#main-content`，前进/后退导航恢复正常。
- 依赖：`@params`（Hugo js.Build 内建），无新增第三方依赖。