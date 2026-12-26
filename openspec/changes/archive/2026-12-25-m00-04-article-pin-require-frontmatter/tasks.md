# Tasks

## 1. 配置开关与说明

- [x] 1.1 在 `HugoMedia/hugo.toml` 的 `[params.features]` 中新增 `requireFrontMatter` 开关并置于该表最顶端（注释改为行尾），补充注释说明 `pin` / `pin_all`（front matter 数字变量，越小越靠前；`pin_all` 使各语言关联文章一并置顶）用法，示例采用 YAML 格式（`pin: 1`）；验证：文件审查可见说明，且 `cd HugoMedia/exampleSite && hugo --minify` 构建通过
- [x] 1.2 在 `HugoMedia/exampleSite/hugo.toml` 注释掉的 `[params.features]` 示例中补充 `pin` / `pin_all` 与 `requireFrontMatter` 的说明注释（示例采用 YAML 格式，`requireFrontMatter` 置于示例最顶端）；验证：文件审查可见说明，构建通过

## 2. 共享预处理 partial

- [x] 2.1 新增 `HugoMedia/layouts/_partials/content/has-front-matter.html`，用 `os.ReadFile .File.Filename` + `trim` 后前缀判断 `---` / `+++` / `{` 判定是否有 front matter，读取失败返回 true（保守兜底）；验证：构建通过，且对临时无 front matter 文章返回 false
- [x] 2.2 新增 `HugoMedia/layouts/_partials/content/list-pages.html`，接收页集，先按 `requireFrontMatter` 开关过滤（复用 2.1），再按 `content/pin-value.html`（见 2.3）拆分置顶/普通段，置顶段按有效置顶值升序后与普通段拼接返回；验证：构建通过
- [x] 2.3 新增 `HugoMedia/layouts/_partials/content/pin-value.html`，返回 dict{pinned, value}：`pinned` = 本页声明 `pin` 或本页/任一语言关联文章声明 `pin_all`（经 `.AllTranslations`）；`value` = min(本页 pin, 本页及各语言关联文章 pin_all)；验证：构建通过

## 3. 列表页接入预处理

- [x] 3.1 修改 `HugoMedia/layouts/home.html`，将 `$pager := .Paginate site.RegularPages` 改为先 `partial "content/list-pages.html" site.RegularPages` 再分页；验证：构建通过
- [x] 3.2 修改 `HugoMedia/layouts/section.html`，`.Paginate .Pages` 前接入同一 partial；验证：构建通过
- [x] 3.3 核查 `HugoMedia/layouts/taxonomy.html`：该页面 `.Pages` 返回的是术语页（分类/标签），非文章，故不接入 `list-pages.html`，保持 `.Paginate .Pages` 原逻辑；验证：构建通过且术语列表正常渲染
- [x] 3.4 修改 `HugoMedia/layouts/term.html`，`.Paginate .Pages` 前接入同一 partial；验证：构建通过

## 4. RSS 接入过滤

- [x] 4.1 修改 `HugoMedia/layouts/home.rss.xml`，在 `range` 前用 `list-pages.html` 处理页集；验证：构建通过且 `requireFrontMatter = true` 时 `public/index.xml` 不含无 front matter 文章
- [x] 4.2 修改 `HugoMedia/layouts/section.rss.xml`、`term.rss.xml` 接入同一 partial；`taxonomy.rss.xml` 的 `.RegularPages` 为术语页、非文章，故不接入；验证：构建通过

## 5. 卡片 pinned 徽标

- [x] 5.1 修改 `HugoMedia/layouts/_partials/cards/card-xhs.html`，改用 `content/pin-value.html` 判定（`pin` 或 `pin_all`）后输出右上角 `.xhs-pin` 徽标（内联 Lucide pin SVG 图标，不显示「pinned」文字，aria-label / title 通过 i18n 键 `pinned` 提供）；验证：构建通过且置顶文章卡片含 `.xhs-pin`
- [x] 5.2 修改 `HugoMedia/assets/css/styles/xhs.css`，给 `.xhs-card` 加 `position: relative`，新增 `.xhs-pin` 右上角绝对定位药丸样式；验证：构建通过且徽标渲染于卡片右上角
- [x] 5.3 在 `HugoMedia/i18n/` 六个语言文件（zh-hans/zh-lit/en/ja/ko/vi）新增 `pinned` 键，徽标可读文本随语言切换；验证：构建通过且各语言站点徽标 aria-label / title 取对应译文

## 6. 集成验证

- [x] 6.1 在 exampleSite 临时造样例：一篇 `pin: 1` 文章、一篇无 front matter 文章，验证 `requireFrontMatter = true` 时首页置顶排序正确、置顶文章徽标展示、无 front matter 文章不出现在列表与 RSS；验证完成后移除临时样例
- [x] 6.2 在 exampleSite 用既有跨语言翻译对（如 `posts/code-optimization`）临时在中文篇声明 `pin_all: 1`，验证英文关联篇在英文列表页同样置顶并展示徽标、中文篇按 `pin_all` 值置顶；验证完成后移除临时样例

## Workflow follow-up

- 归档该 change，将 `article-pinning` 与 `front-matter-required` 两个 spec 合并进主 spec。