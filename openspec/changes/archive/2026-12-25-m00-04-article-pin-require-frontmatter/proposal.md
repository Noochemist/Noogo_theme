# Proposal

## Why

当前主题的列表页（home / section / taxonomy / term）把 `site.RegularPages` 或 `.Pages` 直接交给 `.Paginate`，不做任何排序与筛选：文章一律按 Hugo 默认（日期降序）排列，站点作者无法把重要文章长期置顶；也没有机制拒绝缺少 front matter 的「裸」Markdown 文章进入列表与 RSS。

对于需要「重点文章稳定靠前展示」或「强制所有文章规范携带 front matter」的站点，这两点都是明确的空白。

## What Changes

新增两个相互独立、均在 `[params.features]` 下配置的特性，并共享一套列表页预处理逻辑：

1. **文章置顶（pin / pin_all）**：文章 Front Matter 新增数字变量 `pin`，值越小排序越靠前。声明了 `pin` 的文章整体排在未声明 `pin` 的文章之前；未声明者维持默认日期降序。另新增 `pin_all` 变量：声明 `pin_all` 的文章，其所有语言的关联文章（含本语言）一并置顶，有效置顶值取本页 `pin` 与本页及各语言关联文章 `pin_all` 中的最小值。置顶文章在文章卡片右上角展示「pinned」徽标（内联开源 SVG 图标，不显示文字；可读文本 aria-label / title 通过 i18n 键 `pinned` 提供，`pin_all` 复用同一键）。
2. **强制 front matter（requireFrontMatter）**：`[params.features]` 新增 `requireFrontMatter` 布尔开关，为 `true` 时，列表页与 RSS 忽略所有不含 front matter 的 Markdown 文章。

两者共用一个新的列表页预处理 partial，在 `.Paginate` 之前对页集做「过滤 + 排序」，避免四个列表页模板各写一份逻辑。

## Capabilities

### New Capabilities

- `article-pinning`: 文章置顶——`pin` / `pin_all` front matter 变量、列表页按有效置顶值升序排序的优先级、卡片右上角 pinned 徽标。
- `front-matter-required`: 强制 front matter——`requireFrontMatter` 开关下，忽略所有不含 front matter 的 Markdown 文章。

### Modified Capabilities

（无）

## Impact

- 代码：
  - `HugoMedia/hugo.toml`（`[params.features]` 注释说明 + `requireFrontMatter` 开关；`requireFrontMatter` 移至该表最顶端、注释改为行尾，`pin` / `pin_all` 示例采用 YAML 格式）
  - `HugoMedia/exampleSite/hugo.toml`（示例注释说明 `pin` / `pin_all` 用法与 `requireFrontMatter` 开关，示例采用 YAML 格式）
  - `HugoMedia/layouts/home.html`、`section.html`、`taxonomy.html`、`term.html`（分页前调用预处理 partial）
  - `HugoMedia/layouts/_partials/content/list-pages.html`（新增：排序 + 过滤共享逻辑）
  - `HugoMedia/layouts/_partials/content/pin-value.html`（新增：有效置顶值计算，含 `pin_all` 跨语言关联）
  - `HugoMedia/layouts/_partials/content/has-front-matter.html`（新增：front matter 检测）
  - `HugoMedia/layouts/_partials/cards/card-xhs.html`（新增 pinned 徽标，仅图标 + i18n 可读文本）
  - `HugoMedia/i18n/zh-hans.toml`、`zh-lit.toml`、`en.toml`、`ja.toml`、`ko.toml`、`vi.toml`（新增 `pinned` 键）
  - `HugoMedia/assets/css/styles/xhs.css`（新增 pinned 徽标样式）
  - `HugoMedia/layouts/home.rss.xml`、`section.rss.xml`、`taxonomy.rss.xml`、`term.rss.xml`（RSS 过滤）
- 行为：`pin` / `pin_all` 未声明时列表顺序不变（无回归）；`requireFrontMatter = false`（默认）时列表与 RSS 行为不变（无回归）。
- 依赖：`.Params.title`（Hugo 内建页面属性）用于 front matter 检测；`sort`（Hugo 内建）用于置顶排序，`.AllTranslations` 用于 `pin_all` 跨语言关联；Lucide `pin` 图标（MIT 许可，内联 SVG）。