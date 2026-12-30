# Spec Delta

## Purpose

定义文章详情页 postmeta 中四个日期变量（`created` / `date` / `published` / `lastmod`）的语义与显示规则，让文章能表达从写作到更新的时间线。

## ADDED Requirements

### Requirement: 四个日期变量的语义

文章 Front Matter 的四个日期变量 `created`、`date`、`published`、`lastmod` MUST 分别表示写作、完成、发布、更新；变量值为空时视为该时间点未声明。

#### Scenario: 四个日期语义

- **WHEN** 文章声明了 `created`、`date`、`published`、`lastmod` 四个变量
- **THEN** 它们分别表示写作、完成、发布、更新四个时间点

### Requirement: 非空日期不超过两个时全部显示

当四个日期变量中非空的数量 ≤ 2 时，文章页 postmeta（作者之后）MUST 按时间升序显示全部非空日期。

#### Scenario: 显示两个非空日期

- **WHEN** 文章声明 `date` 为 2026-11-01（完成）、`published` 为 2026-12-01（发布），其余日期为空
- **THEN** postmeta 显示 `作者 · 完成 2026-11-01 · 发布 2026-12-01`

#### Scenario: 显示单个非空日期

- **WHEN** 文章仅声明了 `date`，其余三个日期为空
- **THEN** postmeta 显示 `作者 · 完成 <date>`

#### Scenario: 无日期不显示

- **WHEN** 四个日期变量均为空
- **THEN** postmeta 不显示任何日期（仅作者与后续阅读/字数统计）

### Requirement: 非空日期三个及以上时显示最早与最晚

当四个日期变量中非空的数量 ≥ 3 时，文章页 postmeta MUST 只显示最早与最晚两个日期。

#### Scenario: 显示最早与最晚两个日期

- **WHEN** 文章声明 `created` 为 2026-10-25（写作）、`date` 为 2026-11-20（完成）、`lastmod` 为 2026-12-30（更新），`published` 为空
- **THEN** postmeta 显示 `作者 · 写作 2026-10-25 · 更新 2026-12-30`

### Requirement: 日期标签与格式

日期标签（写作 / 完成 / 发布 / 更新）MUST 通过 i18n 键提供，日期采用现有 `:date_long` 格式；日期之后仍接原有阅读/字数统计。

#### Scenario: 标签取自 i18n

- **WHEN** 以某种语言渲染文章详情页
- **THEN** 写作 / 完成 / 发布 / 更新标签取自该语言的 i18n 键，而非硬编码

#### Scenario: 日期格式与后续统计

- **WHEN** postmeta 显示日期
- **THEN** 日期使用 `:date_long` 格式，其后紧跟阅读/字数统计

### Requirement: lastmod 未声明检测依赖站点级配置

`lastmod` 的「未声明即视为空」行为 MUST 依赖站点级配置 `[frontmatter] lastmod = ['lastmod']`；exampleSite 配置 MUST 显式声明该段，主题配置 MUST 以注释说明使用方需在自身站点配置中声明（因 `[frontmatter]` 属站点级配置，不会从主题合并到使用方站点）。

#### Scenario: 未声明 lastmod 不显示更新日期

- **WHEN** 文章未声明 `lastmod`，且站点配置含 `[frontmatter] lastmod = ['lastmod']`
- **THEN** postmeta 不显示「更新」日期，`lastmod` 被视作未声明

### Requirement: archetype 以 YAML 声明日期变量

`archetypes/default.md` MUST 使用 YAML front matter，声明四个日期变量（默认值与 `date` 占位一致），并保留 `pin` / `pin_all` 字段（默认 `-1`）。

#### Scenario: 新建文章使用 YAML

- **WHEN** 通过 `hugo new` 生成新文章
- **THEN** 生成内容使用 YAML front matter，包含四个日期变量与 `pin` / `pin_all` 字段