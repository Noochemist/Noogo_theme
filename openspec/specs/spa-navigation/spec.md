# spa-navigation Specification

## Purpose

定义基于 swup v4 的无缝页面切换行为：声明页面切换容器与忽略规则，在换页完成后广播 `theme:content-replaced` 信号，供各功能模块统一重挂，保证 SPA 换页不丢功能、不产生重复实例。

## Requirements

### Requirement: 切换容器声明

主题必须通过 swup 配置声明至少包含 `#main-content` 的切换容器；凡由页面上下文生成的 header 区块（如 `[data-lang-switch]` 语言切换块）在 i18n 开启且站点语言数大于 1 时必须一并列入容器随换页刷新；i18n 关闭时该容器不渲染，swup 容器列表必须相应收敛为仅 `#main-content`，避免容器缺失导致导航失败。

#### Scenario: 正文容器随换页整体替换

- GIVEN swup 配置 `containers` 至少包含 `#main-content`
- WHEN 从首页 SPA 导航进入文章页
- THEN `#main-content` 的内容整体替换为新页内容

#### Scenario: i18n 开启时语言切换块一并刷新

- GIVEN i18n 开启且站点语言数大于 1
- WHEN 从首页 SPA 导航进入文章页
- THEN `#main-content` 与 `[data-lang-switch]` 的内容整体替换为新页内容

#### Scenario: 语言切换块携带新页链接

- GIVEN 从首页 SPA 进入文章页
- WHEN 换页完成
- THEN 容器内语言切换块的链接为新页`服务端渲染`的动态链接而非残留旧页链接

#### Scenario: i18n 关闭时仅替换正文容器

- GIVEN `site.Params.features.i18n = false`
- WHEN 浏览器前进或后退返回上一页
- THEN swup 仅替换 `#main-content`，导航正常返回且无上一页残片残留

### Requirement: 换页完成重挂广播

swup 换页替换完成后必须触发 `theme:content-replaced` 事件；主题内所有依赖容器内 DOM 的功能模块（目录、搜索、评论、公式/图表、无限滚动等）必须监听该事件完成重挂与状态重算。

#### Scenario: 换页后功能模块重挂

- GIVEN swup 换页替换完成
- WHEN 触发 `theme:content-replaced`
- THEN 各功能模块按信号完成重新初始化且不产生重复实例

### Requirement: 忽略规则与整页导航

swup 必须配置 `ignore` 以排除无需 SPA 处理的元素（如 `[data-no-swup]`、语言切换项），并配置 `animationSelector` 尊重 `prefers-reduced-motion`。

#### Scenario: 语言切换走整页导航

- GIVEN 语言切换项带 `data-no-swup` 且列入 ignore
- WHEN 点击语言切换项
- THEN 触发整页导航而非 SPA 局部替换，`<html lang>` 随整页更新