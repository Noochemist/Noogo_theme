# i18n Specification

## Purpose

定义多语言支持与语言切换行为：支持 5 种语言（zh-hans/en/ja/ko/vi）的同构内容树，切换器为当前页解析目标语言链接，并保证不同语言间通过评论等语言态互不串台。

## Requirements

### Requirement: 五语言配置与内容树

主题必须为 `zh-hans/en/ja/ko/vi` 五种语言声明独立的 `[languages.*]` 配置，并维护同构对译的内容树支撑自动翻译配对。

#### Scenario: 五种语言均产出站点

- GIVEN `defaultContentLanguage="zh-hans"` 且五种语言配置齐备
- WHEN 构建站点
- THEN 每个语言站点均产出独立可访问的内容（`/`、`/en/`、`/ja/`、`/ko/`、`/vi/`）

### Requirement: 语言切换目标三级解析

语言切换器必须依次按「自动翻译配对 → 同相对路径结构兜底 → 目标语言首页」三级策略解析目标链接，保证有对应内容的语言转换不随机落回首页。

#### Scenario: 自动配对命中

- GIVEN 当前文章在两种语言下相对路径一致
- WHEN 点击语言切换项
- THEN 目标链接为该文章在目标语言的对应页

#### Scenario: 束平铺异构结构兜底

- GIVEN 当前语言为束结构 `posts/x/index.md`、目标语言为平铺 `posts/x.md`
- WHEN 切换语言
- THEN 按「去扩展名相对路径 + GetPage」命中目标语言同路径页

#### Scenario: 目标语言无对应内容

- GIVEN 目标语言确实不存在当前内容
- WHEN 切换语言
- THEN 落回目标语言首页

### Requirement: 短标签与语言态隔离

语言切换触发钮可使用 `shortLabel` 简称展示；评论系统等与语言相关的功能必须以语言键（如 `<html lang>`）隔离或按配置合并，避免语言间串台。

#### Scenario: 切换钮使用短标签

- GIVEN `[languages.xx.params].shortLabel` 已配置
- WHEN 渲染触发钮
- THEN 触发钮显示短标签，下拉仍显示全称

#### Scenario: 评论语言键归一化

- GIVEN giscus 评论挂载点存在
- WHEN 挂载时读取 `document.documentElement.lang`
- THEN `zh-hans` 映射为 `zh-CN`、`zh-hant` 映射为 `zh-TW` 并生成有效的 giscus 资源地址