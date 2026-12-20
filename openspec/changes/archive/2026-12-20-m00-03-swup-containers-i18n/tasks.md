# Tasks

## 1. swup 容器列表动态收敛

- [x] 1.1 在 `assets/js/spa/swup-loader.js` 导入 `@params` 并按 `params.hasLangSwitch` 动态构建 `containers` 数组；验证：i18n=false 时 `npm run build` 后产物含 `hasLangSwitch:!1` 且容器收敛为仅 `#main-content`
- [x] 1.2 在 `layouts/_partials/head/js.html` 计算 `$hasLangSwitch := and site.Params.features.i18n (gt (len hugo.Sites) 1)` 并经 `js.Build` 的 `params` 注入；验证：`npm run build` 通过，且注入的 `hasLangSwitch` 条件与 `lang-switch.html` 渲染条件逐字一致

## 2. 双开关状态回归

- [x] 2.1 验证 i18n=false：`hugo server` 下从文章页前进/后退返回上一页正常、无「容器不匹配」错误、无上一页残片残留
- [x] 2.2 验证 i18n=true：语言切换块随换页刷新、链接为服务端渲染的新页链接，行为与修复前一致无回归

## Workflow follow-up

- 归档该 change，将 `spa-navigation` spec 的「切换容器声明」更新合并进主 spec。