---
session_id: "001-propose-apply-archive-m00-04-article-pin-require-frontmatter"
project_root: "/Users/schore/zscodes/Noogo_theme"
agent: "DeepSeek-V4-Pro"
git_branch: "main"
git_commit: "e61d7cf"
changes: ["m00-04-article-pin-require-frontmatter"]
---

# 文章置顶与强制 front matter 特性 propose + apply + 归档（补录）

- **时间**：2026-12-25（补录）
- **模型**：DeepSeek-V4-Pro
- **耗时**：约 90 分钟（补录，估算）

### 用户输入

"加入两个新特性:
1. 加入文章的置顶feature，在文章的Front Matter里面设计一个变量，pin, 值是一个数字，数字越小文章越靠前，是在文章卡片和列表项的显示当中的右上角加一个pinned的显示，优先找开源图标，或者是特殊版式的"pinned"文字。将这一变量和用法在配置文件features 部分中说明。
2. 配置文件fatures 部分加入一个 requreFrontMatter 变量，为 true 时，忽略所有没有 front matter的markdown文章。
Propose并且apply,归档会话。注意change的命名，要介于已完成的change和后续change的命名之间。"

### 模型输出

按 OpenSpec 流程新增 change `m00-04-article-pin-require-frontmatter`（命名介于已归档的 `m00-03-swup-containers-i18n` 与后续变更之间），定义两个新能力并实施：

1. **文章置顶（article-pinning）**：Front Matter 数字变量 `pin`，值越小越靠前；声明 `pin` 的文章整体排在未声明之前，未声明者维持默认日期降序。置顶文章在卡片右上角展示 pinned 徽标（内联 Lucide `pin` 开源 SVG，MIT 许可）。
2. **强制 front matter（front-matter-required）**：`[params.features].requireFrontMatter` 布尔开关，为 `true` 时列表页与 RSS 忽略所有无 front matter 的 Markdown 文章。

实现要点：共享 partial `list-pages.html` 在 `.Paginate` 前做「过滤 + 排序」，`has-front-matter.html` 用 `os.ReadFile` 读取原始文件首段前缀判定（`---`/`+++`/`{` 视为含 front matter，读取失败保守返回 true）。排查中发现 `os.FileExists` 在 Hugo 安全策略下对有效文件恒返 false，改 `os.ReadFile` 解决过滤失效。`taxonomy.html`/`taxonomy.rss.xml` 的 `.Pages`/`.RegularPages` 返回术语页而非文章，不接入预处理。

归档：change 移入 `openspec/changes/archive/2026-12-25-m00-04-article-pin-require-frontmatter/`，两个 delta 规格同步生成主规格 `openspec/specs/article-pinning/spec.md` 与 `openspec/specs/front-matter-required/spec.md`。

### 改动文件

- `HugoMedia/hugo.toml`（修改：`[params.features]` 补 `pin` 与 `requireFrontMatter` 用法注释与默认配置）
- `HugoMedia/exampleSite/hugo.toml`（修改：示例注释说明 `pin`/`requireFrontMatter` 用法）
- `HugoMedia/layouts/_partials/content/list-pages.html`（新增：列表页「过滤 + 排序」共享预处理）
- `HugoMedia/layouts/_partials/content/has-front-matter.html`（新增：无 front matter 检测）
- `HugoMedia/layouts/home.html`、`section.html`、`term.html`（修改：分页前调用预处理 partial）
- `HugoMedia/layouts/home.rss.xml`、`section.rss.xml`、`term.rss.xml`（修改：RSS 同步过滤与排序）
- `HugoMedia/layouts/taxonomy.html`、`taxonomy.rss.xml`（修改：仅补注释，说明术语页不接入预处理）
- `HugoMedia/layouts/_partials/cards/card-xhs.html`（修改：新增 pinned 徽标）
- `HugoMedia/assets/css/styles/xhs.css`（修改：新增 pinned 徽标样式）
- `openspec/specs/article-pinning/spec.md`、`openspec/specs/front-matter-required/spec.md`（新增：主规格）

### 验证结果

- `hugo --minify --cleanDestinationDir` 构建通过，无 ERROR / WARN。
- 置顶排序（pin=1 先于 pin=2）、pinned 徽标、`requireFrontMatter=true` 过滤无 front matter 文章均验证通过；临时测试文件已清理。
- `openspec validate --specs`：10 passed 0 failed。

### 遗留问题

- 会话归档与 project-flow 同步（milestones/roadmap/current-state/changelog/软链接）未完成，留待下一任务补录。

### 下一步

- 补录会话归档并同步 project-flow（即用户后续指出的「没有归档会话」）。