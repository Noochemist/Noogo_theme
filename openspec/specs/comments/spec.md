# comments Specification

## Purpose

定义第三方评论系统的接入行为：容器内只输出挂载点与配置属性，客户端在容器外常驻运行并运行时注入 provider 客户端，处理 swup 换页后的重挂与各 provider 独有的销毁/重置生命周期。

## Requirements

### Requirement: 挂载点与配置输出

评论 partial 只能输出 `<div id="comments">` 挂载点与 `data-comments-*` 系列配置属性（provider、仓库、分类、环境等），不得在容器内直接输出第三方 `<script>`。

#### Scenario: 文章页输出评论挂载点

- GIVEN 文章页启用评论功能
- WHEN 渲染文章页
- THEN 输出 `<div id="comments">` 及 `data-comments-provider` 等配置属性，无内联第三方脚本

### Requirement: 运行时注入与换页重挂

评论客户端必须由常驻 JS（`features/comments.js`）在运行时 `appendChild` 注入并注册进 `loadModule`/`MODULE_KEYS`/`rewire`；首载与 `theme:content-replaced` 后均须重新挂载，保证动态注入脚本在 swup 容器替换后仍执行。

#### Scenario: SPA 换页后评论重挂

- GIVEN 从首页 SPA 进入文章页
- WHEN 容器完成替换并触发 `theme:content-replaced`
- THEN 评论 provider 客户端被重新注入挂载点且不产生重复实例

### Requirement: 各 provider 生命周期

评论模块必须按 provider 采用对应生命周期处理：giscus/utterances 直接重注入客户端、twikoo 先 `destroy` 再 `init`、waline 销毁旧实例后 `init`、disqus 复用 `window.DISQUS.reset`。

#### Scenario: twikoo 销毁重建

- GIVEN 评论 provider 为 twikoo
- WHEN swup 换页触发重挂
- THEN 先调用 `destroy()` 再 `init()`，无重复监听

#### Scenario: giscus 语言映射与急切加载

- GIVEN 评论 provider 为 giscus
- WHEN 挂载 giscus 客户端
- THEN 语言键映射为 giscus 白名单标签（`zh-hans→zh-CN`）且采用 `data-loading="eager"` 立即建立 iframe

### Requirement: 自定义评论注入

`custom` provider 必须独立分支读取文章 front matter `commentsHtml` 并直接注入，不得落入 giscus 等内置 provider 的处理分支。

#### Scenario: 自定义评论注入

- GIVEN 文章 front matter 设置了 `commentsHtml`
- WHEN 渲染评论挂载点
- THEN 输出自定义评论 HTML 且不经过任何内置 provider 处理