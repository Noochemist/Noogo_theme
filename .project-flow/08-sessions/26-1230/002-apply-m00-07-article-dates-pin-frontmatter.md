---
session_id: "002-apply-m00-07-article-dates-pin-frontmatter"
project_root: "/Users/schore/zscodes/Noogo_theme"
agent: "DeepSeek-V4-Pro"
git_branch: "main"
git_commit: "20f3ed8"
changes: ["m00-07-article-dates-pin-frontmatter"]
---

# 002-apply-m00-07-article-dates-pin-frontmatter

- **时间**：2026-12-30
- **模型**：DeepSeek-V4-Pro
- **耗时**：约 60 分钟（估算）

### 用户输入

"apply"

"Continue"

### 模型输出

- 按 `tasks.md` 完成全部 6 组任务：
  - 六语言 i18n 各新增 `articleCreated`/`articleCompleted`/`articlePublished`/`articleUpdated` 四键（写作/完成/发布/更新）。
  - 新增 `content/postmeta-dates.html` partial：`.Params.<key>` 检测非空 + `.Date`/`.Lastmod`/`time.AsTime` 取值，`.Unix()` 升序排序，「≤2 全显 / ≥3 取首尾」，输出 ` · 标签 日期` 片段串。
  - `page-xhs.html` 用 `partial "content/postmeta-dates.html" .` 替换硬编码单日期。
  - `pin-value.html` 两处判定改为 `and (isset .Params "pin") (ne .Params.pin -1)`，`pin_all` 同理，实现 `-1` 哨兵。
  - 主题与 exampleSite 两处 `archetypes/default.md` 由 TOML 转 YAML，补齐四日期与 `pin`/`pin_all`。
- 排查并修复 Hugo `lastmod` 自动回退问题：`lastmod` 默认映射含 `date` 回退，未声明时会把 `date` 值注入 `.Params.lastmod`，导致「更新」恒显示。修复为站点级配置 `[frontmatter] lastmod = ['lastmod']`；因该段属站点级配置不会从主题合并，故写入 `exampleSite/hugo.toml`，主题 `hugo.toml` 与 partial 注释说明使用方需自行声明。
- 同步更新 `design.md`（新增 Decision 7）、`specs/article-dates/spec.md`（新增「lastmod 未声明检测依赖站点级配置」需求）、`tasks.md`（补 2.3 任务并勾选全部）。

### 改动文件

- `HugoMedia/i18n/zh-hans.toml`（新增四键）
- `HugoMedia/i18n/en.toml`（新增四键）
- `HugoMedia/i18n/lzh.toml`（新增四键）
- `HugoMedia/i18n/ja.toml`（新增四键）
- `HugoMedia/i18n/ko.toml`（新增四键）
- `HugoMedia/i18n/vi.toml`（新增四键）
- `HugoMedia/layouts/_partials/content/postmeta-dates.html`（新增）
- `HugoMedia/layouts/_partials/page/page-xhs.html`（接入日期 partial）
- `HugoMedia/layouts/_partials/content/pin-value.html`（-1 哨兵）
- `HugoMedia/archetypes/default.md`（TOML 转 YAML）
- `HugoMedia/exampleSite/archetypes/default.md`（TOML 转 YAML）
- `HugoMedia/hugo.toml`（`[frontmatter]` 注释说明）
- `HugoMedia/exampleSite/hugo.toml`（`[frontmatter] lastmod = ['lastmod']`）
- `openspec/changes/m00-07-article-dates-pin-frontmatter/design.md`（Decision 7 与风险订正）
- `openspec/changes/m00-07-article-dates-pin-frontmatter/specs/article-dates/spec.md`（补需求）
- `openspec/changes/m00-07-article-dates-pin-frontmatter/tasks.md`（补 2.3 并勾选）

### 验证结果

- `hugo --source HugoMedia/exampleSite --minify` 整站构建成功（195/71/62/62/62/73 页，无模板/解析错误）。
- 本地渲染验证：≤2 个非空日期全显（`作者 · 完成 … · 发布 …`）、≥3 个取首尾（`作者 · 写作 2026-10-25 · 更新 2026-12-30`）；`pin_all: -1` 的文章不再置顶、不显示徽标。
- `hugo new` 生成新文章为 YAML，四日期与 `pin`/`pin_all`（默认 -1）齐全；测试文件已删除。

### 遗留问题

- `[frontmatter]` 段属站点级配置，不会从主题配置合并到使用方站点——使用方需在自身站点配置中显式声明 `[frontmatter] lastmod = ['lastmod']`，否则未声明 `lastmod` 的文章会多显示「更新」日期（已在主题注释与 spec 中说明）。

### 下一步

- 归档 `m00-07-article-dates-pin-frontmatter`，将 `article-dates`（新增）与 `article-pinning`（-1 哨兵）同步进主 spec。