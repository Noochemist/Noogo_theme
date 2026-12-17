# style-system Specification

## Purpose

提供多风格主题切换机制：以 body 风格类驱动 CSS 自定义属性切换品牌色与布局变量，以 partial 分发路由选择风格模板，并在未接线风格时回退到已实现的 xhs 风格保证全站可用。

## Requirements

### Requirement: 风格模板分发与回退

主题必须通过 `$implemented` 白名单选择实际渲染的风格模板；`[params.style]` 指定的风格不在白名单内时，必须回退渲染 xhs 风格，不得报错。

#### Scenario: 指定已实现风格正常渲染

- GIVEN `[params.style]` 为已在白名单中的 `xhs`
- WHEN 构建任一页面并渲染其风格 partial
- THEN 页面输出对应的 `body class="style-xhs"` 与 xhs 风格模板结构

#### Scenario: 指定未接线风格回退 xhs

- GIVEN `[params.style]` 为 `zhihu`（未接线）
- WHEN 构建页面
- THEN 页面按 xhs 风格渲染且构建不报错

### Requirement: CSS 自定义属性层级

主题必须将样式划分为基础层、风格层与功能层：基础层提供变量骨架，各风格层以 body 风格类为作用域覆盖 `--brand` 等变量，功能层以通用选择器复用。

#### Scenario: 风格变量按 body 类生效

- GIVEN 页面输出 `body class="style-xhs"`
- AND 页面加载 `styles/xhs.css`
- THEN 页面内 `--brand` 取 xhs 风格定义值且不影响其他风格类

#### Scenario: 五风格 CSS 齐备

- GIVEN 主题资产目录包含 `styles/xhs|zhihu|wechat|medium|quora.css`
- WHEN 构建站点
- THEN 每个文件均被 Hugo Pipes 编译进相应风格的产物或按需引用

### Requirement: 风格配置预置

每个风格必须在 `[params.styleOptions.*]` 中预置其布局参数（如网格列数、卡片比例、是否显示分类栏等），风格模板接线后再行消费。

#### Scenario: xhs 风格读取布局配置

- GIVEN `[params.styleOptions.xhs]` 配置 `gridColumns=5`、`cardRatio=3/4`
- WHEN xhs 风格渲染卡片网格
- THEN 网格列数与卡片比例符合配置值