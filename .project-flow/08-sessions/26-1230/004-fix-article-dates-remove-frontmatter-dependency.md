---
session_id: "004-fix-article-dates-remove-frontmatter-dependency"
project_root: "/Users/schore/zscodes/Noogo_theme"
agent: "DeepSeek-V4-Pro"
git_branch: "main"
git_commit: "20f3ed8"
changes: ["m00-07-article-dates-pin-frontmatter"]
---

# 004-fix-article-dates-remove-frontmatter-dependency

- **时间**：2026-12-30
- **模型**：DeepSeek-V4-Pro
- **耗时**：约 30 分钟（估算）

### 用户输入

"1. 尝试验证 2. 修改
补会话归档，提交前三个远程"

（背景：002 会话遗留的「更新」字段「空即未声明」依赖站点级 `[frontmatter] lastmod = ['lastmod']` 配置，而该段属站点级配置、不会从主题合并到使用方，需彻底消除该依赖。）

### 模型输出

- 将「更新」日期字段由 Hugo 预定义 `lastmod` 改为自定义字段 `updated`，从根上消除回退注入：
  - `lastmod` 是 Hugo 日期字段，未声明时会被 Hugo 按 `[frontmatter].lastmod` 映射链回退注入（如 `date` / `modified`），导致「更新」恒显示；原 002 方案靠站点级配置 `lastmod = ['lastmod']` 规避，但该段不随主题合并，存在使用方依赖。
  - `updated` 不被 Hugo 识别、无回退链、未声明即空，故无需任何 `[frontmatter]` 配置，实现「未声明即空」检测。
- `postmeta-dates.html`：`updated` 分支由 `.Lastmod` 改为 `with .Params.updated` + `time.AsTime`，与 `created`/`published` 两个自定义字段取法一致；顶部注释同步说明「updated 刻意避开 lastmod 回退」。
- `meta.html`（SEO / JSON-LD）三处 `.Lastmod` 引用同步改用 `updated`：
  - 新增 `$updatedTime` / `$hasUpdated`：`$hasUpdated` 仅在显式声明 `.Params.updated` 时为 true。
  - `article:modified_time` / `og:updated_time` 仅在 `$hasUpdated` 时输出（未声明 `updated` 的页面不再回退注入）。
  - JSON-LD `dateModified` 改用 `$updatedTime`（未声明时回退 `publishDate` → `date`，与 `datePublished` 语义对齐）。
- `archetypes/default.md`（主题与 exampleSite 两处）：`lastmod` 字段名改为 `updated`。
- `hugo.toml`（主题与 exampleSite 两处）：移除 `[frontmatter] lastmod` 声明，改为注释说明「updated 自定义字段避开 lastmod 回退，无需站点级配置」。
- 内容文件 `exampleSite/content/zh-hans/projects/aipet-ai-project-engineering-toolkit.md`：唯一声明更新日期的示例，`lastmod` 改为 `updated`。
- 主 spec `openspec/specs/article-dates/spec.md`：将「lastmod 未声明检测依赖站点级配置」需求替换为「更新字段使用自定义名 updated 避免回退」需求，移除配置依赖描述。

### 改动文件

- `HugoMedia/layouts/_partials/content/postmeta-dates.html`（`.Lastmod` → `.Params.updated` + `time.AsTime`）
- `HugoMedia/layouts/_partials/head/meta.html`（新增 `$updatedTime`/`$hasUpdated`，`article:modified_time`/`og:updated_time` 仅在声明 `updated` 时输出，`dateModified` 改用 `updated`）
- `HugoMedia/archetypes/default.md`（`lastmod` → `updated`）
- `HugoMedia/exampleSite/archetypes/default.md`（`lastmod` → `updated`）
- `HugoMedia/hugo.toml`（移除 `[frontmatter]`，改注释说明）
- `HugoMedia/exampleSite/hugo.toml`（移除 `[frontmatter] lastmod = ['lastmod']`，改注释说明）
- `HugoMedia/exampleSite/content/zh-hans/projects/aipet-ai-project-engineering-toolkit.md`（`lastmod` → `updated`）
- `openspec/specs/article-dates/spec.md`（需求「更新字段使用自定义名 updated 避免回退」替换原配置依赖需求）

### 验证结果

- `hugo --source HugoMedia/exampleSite`（无 `[frontmatter]` 配置段）整站构建成功，六语种无报错。
- 未声明 `updated` 的文章（如 `guwen-yueyanglou`）不再输出 `article:modified_time` / `og:updated_time` meta 标签，`dateModified` 回退与 `datePublished` 一致。
- 声明 `updated` 的文章（`aipet-...toolkit`）正确输出 `article:modified_time` 为该字段值。
- 前端 postmeta 四日期显示逻辑（≤2 全显、≥3 取首尾）不受影响，无配置依赖。

### 遗留问题

- JSON-LD 块 `jsonify` 输出未经 `safeJS` 包裹，Hugo 会在 `<script>` 上下文对值做 JS 转义（`"` → `\"`），导致 `headline`/`description`/`url`/`datePublished`/`dateModified` 等值带字面双引号。该问题为全块既存行为，非本次 `lastmod` → `updated` 变更引入，本次不处理；如需修复应统一对各 `jsonify` 输出追加 `| safeJS`。

### 下一步

- 提交 m00-07 全部改动（含本次 `updated` 修正）并推送至 gitcode / gitee / github 三个远程仓库。