# front-matter-required Specification

## Purpose

定义强制 front matter 能力：通过 `requireFrontMatter` 开关，忽略所有不含 front matter 的 Markdown 文章，使其不出现在列表页与 RSS。

## Requirements

### Requirement: requireFrontMatter 开关

`[params.features]` 提供布尔开关 `requireFrontMatter`，默认关闭（false）；开启（true）时启用「忽略无 front matter 文章」的行为。

#### Scenario: 默认关闭

- **WHEN** 站点未配置 `requireFrontMatter` 或显式设为 false
- **THEN** 所有 Markdown 文章（含无 front matter 的文章）照常进入列表与 RSS

#### Scenario: 显式开启

- **WHEN** `requireFrontMatter = true`
- **THEN** 不含 front matter 的 Markdown 文章被忽略

### Requirement: 列表页忽略无 front matter 文章

当 `requireFrontMatter = true` 时，home、section、taxonomy、term 列表页在分页前必须过滤掉所有不含 front matter 的 Markdown 文章。

#### Scenario: 列表页过滤

- **WHEN** `requireFrontMatter = true` 且站点存在不含 front matter 的 Markdown 文章
- **THEN** 这些文章不出现在任何列表页

#### Scenario: 含 front matter 的文章保留

- **WHEN** `requireFrontMatter = true` 且文章声明了 `title` 字段
- **THEN** 这些文章正常出现在列表页

### Requirement: RSS 忽略无 front matter 文章

当 `requireFrontMatter = true` 时，home、section、taxonomy、term 的 RSS 输出必须过滤掉所有不含 front matter 的 Markdown 文章。

#### Scenario: RSS 过滤

- **WHEN** `requireFrontMatter = true` 且站点存在不含 front matter 的 Markdown 文章
- **THEN** 这些文章不出现在任何 RSS feed 中

### Requirement: front matter 判定以 title 为准

front matter 存在性判定以「页面是否声明 `title` 字段」为准：`.Params.title` 非空视为含 front matter，否则视为无。判定读取页面内存属性（`.Params`），零 I/O、天然兼容本地与模块挂载内容。

- 取舍说明 1：读原始文件可精确且不受 cascade 影响，但每文件至少一次 I/O；读 `.Params.title` 零 I/O，但 `title` 理论上可被 `cascade.params.title` 注入——「不同文章级联同一标题」实际几乎不存在，故接受此风险。
- 取舍说明 2：不可用 `.Title`——无 title 时 Hugo 以文件名兜底生成 `.Title`、恒非空，无法用于判定。

#### Scenario: 声明 title 的文章保留

- **WHEN** `requireFrontMatter = true` 且文章 front matter 声明了 `title`
- **THEN** 该文章视为含 front matter，出现在列表页与 RSS

#### Scenario: 未声明 title 的文章被过滤

- **WHEN** `requireFrontMatter = true` 且文章未声明 `title`（无 front matter、空 front matter 块、或仅声明 `date` 等其他字段）
- **THEN** 该文章视为无 front matter，不出现在列表页与 RSS

#### Scenario: 模块挂载文章同等判定

- **WHEN** `requireFrontMatter = true` 且站点经 `[[module.mounts]]` 挂载引入文章（源文件位于项目根之外）
- **THEN** 挂载文章与本地 `content` 文章按同一 `title` 口径判定（无 I/O 读取，天然兼容）