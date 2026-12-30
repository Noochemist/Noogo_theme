# Design

## Context

文章详情页 postmeta 位于 [page-xhs.html](file:///Users/schore/zscodes/Noogo_theme/HugoMedia/layouts/_partials/page/page-xhs.html) 第 26 行附近，当前硬编码为 `作者 · {{ .Date }} · 阅读/字数`。四个日期变量在 `archetypes/default.md` 中已声明（`created`/`date`/`published`/`lastmod`），但除 `date` 经 `.Date` 显示外，其余三者未在页面使用。

置顶逻辑集中在 [pin-value.html](file:///Users/schore/zscodes/Noogo_theme/HugoMedia/layouts/_partials/content/pin-value.html)，以 `isset .Params "pin"` / `isset .Params "pin_all"` 判定，未处理 `-1`。列表排序复用该 partial 的返回值（[list-pages.html](file:///Users/schore/zscodes/Noogo_theme/HugoMedia/layouts/_partials/content/list-pages.html)）。

一个关键前提：主题已有的 [has-front-matter.html](file:///Users/schore/zscodes/Noogo_theme/HugoMedia/layouts/_partials/content/has-front-matter.html) 以 `.Params.title` 非空判定「front matter 是否声明 title」，并明确注释「不可用 `.Title`（无 title 时 Hugo 以文件名兜底、恒非空）」。这说明在本主题的 Hugo 环境中，顶层 front matter 字段（含 `title`）会原样进入 `.Params`，仅在显式声明时非空——本设计的日期「非空」检测沿用同一惯例。

## Goals / Non-Goals

**Goals:**

- 抽出独立的日期显示 partial，使 postmeta 的日期逻辑单一、可复用、便于测试。
- 四个日期变量的「非空」检测与「值」解析分离，正确处理 Hugo 预定义字段（`date`→`.Date`、`lastmod`→`.Lastmod`）与自定义字段（`created`、`published`）。
- `-1` 哨兵值在置顶值计算的最源头（`pin-value.html`）一次处理，使列表排序、徽标、跨语言逻辑自动继承，无需改动 `list-pages.html`。

**Non-Goals:**

- 不改动列表页排序算法与徽标渲染（仅让 `-1` 在源头失效）。
- 不改变 `requireFrontMatter`（`has-front-matter.html`）判定逻辑。
- 不涉及除 `archetypes/default.md` 外的既有内容文件批量改写。

## Decisions

### 1. 新增 partial `content/postmeta-dates.html`，输出「` · 标签 日期`」片段串

把四个日期变量的收集、排序、截取、格式化全部收进 `content/postmeta-dates.html`，输入页面、输出字符串（无日期时为空串）；`page-xhs.html` 在作者名之后直接拼接该 partial 的返回，再接原有阅读/字数统计。

- 理由：与 `content/pin-value.html`、`content/has-front-matter.html` 的「content 级小工具 partial」风格一致；postmeta 结构保持 `作者 · 日期 · 统计`，阅读/字数统计不变。
- 备选：在 `page-xhs.html` 内联整套逻辑——放弃，模板过长且日后其他模板（如列表卡片）复用困难。

### 2. 非空检测用 `.Params.<key>`，值解析用 `.Date`/`.Lastmod`/`time.AsTime`

四个变量的处理方式：

| 变量 | 语义 | 非空检测 | 值来源 |
| --- | --- | --- | --- |
| `created` | 写作 | `with .Params.created` | `time.AsTime`（自定义字段，front matter 原始字符串） |
| `date` | 完成 | `with .Params.date` | `.Date`（Hugo 预定义，已解析为 `time.Time`） |
| `published` | 发布 | `with .Params.published` | `time.AsTime` |
| `lastmod` | 更新 | `with .Params.lastmod` | `.Lastmod` |

- 理由：`created`/`published` 是自定义字段，仅存于 `.Params`（原始字符串，需 `time.AsTime` 转时间）；`date`/`lastmod` 是 Hugo 预定义字段，`.Date`/`.Lastmod` 已为类型化时间、且与声明值一致，直接取值避免二次解析。非空检测统一走 `.Params.<key>`，与 `has-front-matter.html` 的 `.Params.title` 惯例一致——空值 / 未声明均为 falsy，可被 `with` 跳过。
- 备选：对 `date`/`lastmod` 直接使用 `.Date`/`.Lastmod` 而不检测声明——放弃，因为 `.Lastmod` 未声明时默认等于 `.Date`，会导致「更新」恒显示、破坏「空即未声明」语义。

### 3. 排序用 `.Unix()` 作为键，统一「≤2 全显 / ≥3 取首尾」

将非空日期收集为 `dict{label, t, unix}` 列表，按 `unix` 升序排序：

- 非空数量 `n ≤ 2`：升序全显。
- `n ≥ 3`：升序后取首（最早）与尾（最晚）两个。

- 理由：Hugo 模板 `sort` 对 `int64`（`.Unix()`）排序稳定可靠；`time.Time` 直接作排序键在不同版本表现不一，故用数值键规避。升序后「取首尾」天然满足「最大最小两个」，且最小在前、最大在后，与示例 `写作 2026-10-25 · 更新 2026-12-30` 一致。
- 备选：维护 `created→date→published→lastmod` 的固定顺序、仅对 `≥3` 比较首尾——放弃，固定顺序无法表达作者可能填乱序日期的情况，升序更贴合「最大/最小」语义。

### 4. 日期标签经 i18n 提供，新增四个键

新增 i18n 键 `articleCreated`（写作）、`articleCompleted`（完成）、`articlePublished`（发布）、`articleUpdated`（更新），六个语言文件（`zh-hans`/`en`/`lzh`/`ja`/`ko`/`vi`）各补四项；模板以 `i18n "articleCreated" | default "写作"` 取用并保留兜底。日期格式沿用 `.Date | time.Format ":date_long"`。

- 理由：标签多语言是主题既有约定（`pinned`、`readingTime` 等均走 i18n）；`:date_long` 保持与现状一致。
- 备选：标签硬编码中文——放弃，破坏 i18n。

### 5. `pin-value.html` 在源头过滤 `-1`

将两处判定改为「声明且值非 `-1`」：

```gotemplate
{{- if and (isset .Params "pin") (ne .Params.pin -1) }}
```

`pin_all` 同理（在 `range .AllTranslations` 内）。`$value`、`$all`、`$pinned` 的后续计算与返回结构不变。

- 理由：`pin-value.html` 是置顶有效值的唯一计算点，`list-pages.html` 与徽标 partial 都消费它的返回值，故在此过滤一次即让排序与徽标行为自动正确，改动面最小。
- 备选：在 `list-pages.html` 或徽标处分别过滤——放弃，多处重复且易漏。

### 6. archetype 由 TOML 转 YAML

`HugoMedia/archetypes/default.md` 与 `HugoMedia/exampleSite/archetypes/default.md` 的 front matter 由 `+++`/`key = value` 改为 `---`/`key: value`；主题 archetype 保留四个日期变量与 `pin: -1`/`pin_all: -1`，exampleSite archetype 同步补齐四日期与 `pin`/`pin_all` 字段以保持一致。

- 理由：与主题文档 YAML 示例（`pin: 1`）及 Hugo 推荐格式统一；`pin: -1` 在 YAML 下为整型，`ne .Params.pin -1` 的整型比较可直接成立。
- 备选：仅改主题 archetype、不改 exampleSite——放弃，两处不一致会造成 demo 站点 `hugo new` 产出与主题行为不同。

### 7. `lastmod` 的「空即未声明」依赖站点级 `[frontmatter]` 配置

Hugo 对 `lastmod` 的默认 frontmatter 映射为 `['lastmod', ':git', 'date', 'publishDate']`，未声明 `lastmod` 时会回退为 `date`，且该回退值会注入 `.Params.lastmod`（使 `with .Params.lastmod` 恒成立），导致「更新」日期恒显示——仅靠 Decision 2 的「非空检测走 `.Params.lastmod`」不足以规避。

修复：站点级配置 `[frontmatter] lastmod = ['lastmod']`，仅识别显式声明的 `lastmod`。该段属站点级配置，不会从主题 `hugo.toml` 合并到使用方站点，故：

- `exampleSite/hugo.toml` 显式新增该配置段；
- 主题 `hugo.toml` 不写该段（写了也不生效），改以注释说明使用方需在自身站点配置中声明；
- `postmeta-dates.html` 顶部注释同步说明该依赖。

- 理由：`[frontmatter]` 与 `[security]` 属于站点级配置段，主题配置对使用方站点不生效；只有示例站点与文档能保证该行为正确。
- 备选：仅靠 `.Params.lastmod` 检测——放弃，已实际构建验证无效（回退值会注入 `.Params`）。

## Risks / Trade-offs

- [`.Params.date`/`.Params.lastmod` 是否被 Hugo 暴露为顶层字段存在不确定性] → 主题已有 `.Params.title` 的同类用法且功能正常，属同一机制；若 apply 阶段验证发现 `.Params.date`/`.Params.lastmod` 为空，则回退为对 `date`/`lastmod` 用 `.Date`/`.Lastmod` 恒存在处理，并在 spec 补充说明（此项不影响 spec 的对外行为描述，仅实现细节）。
- [`.Lastmod` 默认回退 `.Date` 造成「更新」误显示] → 已通过站点级 `[frontmatter] lastmod = ['lastmod']`（Decision 7）规避；仅靠 `.Params.lastmod` 检测无效（回退值会注入 `.Params`）。
- [`time.AsTime` 对非标准日期字符串可能解析失败] → archetype 用 `{{ .Date }}` 生成标准 RFC3339 时间串；且 `with` 已过滤空值。极端非法字符串仅跳过该变量，不阻断整页渲染。
- [`-1` 与正数置顶值混用时排序正确性] → `-1` 被整体排除于 `$pinned`，不影响其余文章的 `min(pin, pin_all)` 计算。