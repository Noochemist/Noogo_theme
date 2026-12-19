# search Specification

## Purpose

定义基于 Pagefind 的全文搜索与跨页关键词高亮行为：命令行生成搜索索引，搜索结果跨页携带 `?kw=` 参数，文章页按参数双轨高亮，并在清空搜索框时同步清理地址栏参数与高亮，保持 swup 历史状态完好。

## Requirements

### Requirement: 搜索索引生成

主题必须为站点产物生成 Pagefind 全文搜索索引；站点输出目录必须经由 Pagefind CLI 参数（`--site`）注入，主题内置 `pagefind.yml` 不得包含站点输出路径，仅保留主题级默认配置（如 `exclude_selectors`）。索引配置不写死扫描路径（全量扫描 HTML 并由页面标记把关）。

#### Scenario: 构建后生成索引

- GIVEN `npm run build` 完成 Hugo 构建
- WHEN 在站点输出目录调用 `npx pagefind --site <输出目录>`
- THEN 指定输出目录生成可被搜索前端使用的 Pagefind 索引资产

#### Scenario: 第三方站点不修改主题配置文件

- GIVEN 第三方站点以 submodule 引入主题，未修改主题 `pagefind.yml`
- WHEN 在自身项目根调用 `npx pagefind --site <自己的输出目录>`
- THEN 索引在其输出目录生成，且主题 `pagefind.yml` 未被任何站点修改（主题更新不会产生站点侧配置冲突）

#### Scenario: 缺少站点目录时报错提示

- GIVEN 调用 Pagefind 时未提供 `--site`、`PAGEFIND_SITE` 或配置文件中的 `site` 键
- WHEN 调用 Pagefind
- THEN Pagefind 明确报错提示缺少站点目录，不静默生成错误索引

### Requirement: 搜索入口与结果页

页面必须提供搜索入口与结果呈现，结果项链接携带 `?kw=` 参数用于跨页高亮，且支持双轨高亮（搜索结果页与文章页两处高亮）。

#### Scenario: 搜索结果携带关键词参数

- GIVEN 用户执行搜索输入关键词
- WHEN 点击某条结果进入文章页
- THEN 文章页 URL 携带 `?kw=<关键词>`

#### Scenario: 文章页跨页高亮

- GIVEN 文章页 URL 携带 `?kw=<关键词>`
- WHEN 页面渲染完成
- THEN 正文中命中关键词的片段被高亮标记

### Requirement: 关键词参数清理

清空搜索框必须同步移除地址栏 `?kw=` 参数并清除全部高亮；`history.replaceState` 必须原样保留 `history.state`，不得破坏 swup 后退链。

#### Scenario: 清空搜索框清除高亮与参数

- GIVEN 搜索后地址栏存在 `?kw=`
- WHEN 用户清空搜索框
- THEN 地址栏 `?kw=` 被移除且全部高亮被清除

#### Scenario: 地址栏改写不破坏后退链

- GIVEN 通过 swup SPA 导航进入带 `?kw=` 的页面
- WHEN 清空搜索框触发 `history.replaceState`
- THEN `history.state` 保持不变、浏览器后退仍可正确返回上一页