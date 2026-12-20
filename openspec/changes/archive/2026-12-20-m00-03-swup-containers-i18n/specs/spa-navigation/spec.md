# Spec Delta

## MODIFIED Requirements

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