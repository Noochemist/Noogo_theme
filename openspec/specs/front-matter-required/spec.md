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

- **WHEN** `requireFrontMatter = true` 且文章含 front matter 块（含空 front matter 块）
- **THEN** 这些文章正常出现在列表页

### Requirement: RSS 忽略无 front matter 文章

当 `requireFrontMatter = true` 时，home、section、taxonomy、term 的 RSS 输出必须过滤掉所有不含 front matter 的 Markdown 文章。

#### Scenario: RSS 过滤

- **WHEN** `requireFrontMatter = true` 且站点存在不含 front matter 的 Markdown 文章
- **THEN** 这些文章不出现在任何 RSS feed 中