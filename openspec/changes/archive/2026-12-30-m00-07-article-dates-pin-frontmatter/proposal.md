# Proposal

## Why

文章详情页 postmeta（作者之后）目前只渲染单一 `.Date`：`archetypes/default.md` 里已声明的四个日期变量 `created` / `date` / `published` / `lastmod`（分别代表写作 / 完成 / 发布 / 更新）在文章页完全没有作用，作者无法表达「从写作到更新」的完整时间线。

同时，archetype 默认 `pin = -1` / `pin_all = -1`，但现行置顶逻辑用 `isset` 判定 `pin` 是否存在，导致 `-1` 被当成有效置顶值（`-1` 小于任何正数，新文章反而被排到最前），与「-1 表示未置顶」的直觉相悖。

此外，archetype 的 front matter 仍是 TOML 格式（`+++` 分隔、`key = value`），与主题文档中已采用的 YAML 示例（如 `hugo.toml` 注释里的 `pin: 1`）不一致，需统一为 YAML。

## What Changes

1. **文章页四日期显示（新增 `article-dates` 能力）**：文章详情页作者之后的 postmeta 由单一 `.Date` 改为按规则显示四个日期变量：
   - 非空日期 ≤ 2 个时，按时间升序显示全部非空日期，形如 `author · 完成 2026-11-01 · 发布 2026-12-01`；
   - 非空日期 ≥ 3 个时，只显示最早与最晚两个，形如 `author · 写作 2026-10-25 · 更新 2026-12-30`。
   - 日期沿用现有 `:date_long` 格式，标签（写作/完成/发布/更新）通过 i18n 键提供；日期之后仍接原有阅读/字数统计。
2. **pin / pin_all 的 -1 哨兵值（修改 `article-pinning` 能力）**：`pin` / `pin_all` 值为 `-1` 时视为变量不存在（不置顶），使 archetype 默认 `pin: -1` / `pin_all: -1` 不再导致新文章误置顶；其原有作用逻辑（值越小越靠前、`pin_all` 跨语言一并置顶、置顶徽标）不变。
3. **front matter 改为 YAML**：`archetypes/default.md`（主题与 exampleSite 两份）由 TOML 改为 YAML 格式，声明四个日期变量与 `pin` / `pin_all`（默认 `-1`）等字段。

## Capabilities

### New Capabilities

- `article-dates`: 文章详情页 postmeta 的四个日期变量（`created`/`date`/`published`/`lastmod`）语义与显示规则，以及 archetype 以 YAML 格式声明这四个日期变量。

### Modified Capabilities

- `article-pinning`: 新增 `pin` / `pin_all` 值为 `-1` 时等同未声明的语义。

## Impact

- 代码：
  - `HugoMedia/layouts/_partials/page/page-xhs.html`（postmeta 由单一 `.Date` 改为调用日期显示 partial）
  - `HugoMedia/layouts/_partials/content/postmeta-dates.html`（新增：四日期筛选、排序与显示）
  - `HugoMedia/layouts/_partials/content/pin-value.html`（`pin` / `pin_all` 为 `-1` 时视为未声明）
  - `HugoMedia/i18n/zh-hans.toml`、`en.toml`、`lzh.toml`、`ja.toml`、`ko.toml`、`vi.toml`（新增四个日期标签键）
  - `HugoMedia/archetypes/default.md`、`HugoMedia/exampleSite/archetypes/default.md`（front matter 改为 YAML）
- 行为：`pin` / `pin_all` 未声明或为 `-1` 时列表顺序与徽标行为不变（无回归）；日期显示仅影响文章详情页 postmeta；`requireFrontMatter` 判定（以 `title` 为准）不受影响。
- 依赖：Hugo 内建页面属性 `.Date`、`.Lastmod` 与 `.Params.created`、`.Params.published`，Hugo `time` 模板函数；`pin_all` 跨语言关联沿用 `.AllTranslations`。