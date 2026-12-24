---
session_id: "003-Hugo弃用警告与原始HTML被省略修复"
project_root: "/Users/schore/zscodes/Noogo_theme"
agent: "DeepSeek-V4-Pro"
git_branch: "main"
git_commit: "8110c8e"
changes: []
---

# Hugo 弃用警告与原始 HTML 被省略修复

- **时间**：2026-12-24
- **模型**：DeepSeek-V4-Pro
- **耗时**：约 20 分钟

### 用户输入

"WARN  deprecated: .Language.LanguageCode was deprecated in Hugo v0.158.0 and will be removed in a future release. Use .Language.Locale instead.
WARN  deprecated: .Site.Sites and .Page.Sites was deprecated in Hugo v0.156.0 and will be removed in a future release. Use hugo.Sites instead.
WARN  Raw HTML omitted while rendering "/Users/schore/zscodes/Noogo_theme/HugoMedia/exampleSite/content/zh-hans/coding/git-branch-workflow.md"; see `https://gohugo.io/getting-started/configuration-markup/#rendererunsafe`
You can suppress this warning by adding the following to your project configuration:
ignoreLogs = ['warning-goldmark-raw-html']

查看这几个警告能否修复，如果应当修复，就修复并归档会话。"

### 模型输出

- 三条警告均可修复，且应当修复：
  1. `.Language.LanguageCode` 已弃用，改用 `.Language.Locale`（`head/meta.html` 第 8、28 行两处）。
  2. `site.Sites` 已弃用，改用 `hugo.Sites`（`head/meta.html` 第 27 行，与主题其它部分一致）。
  3. 原始 HTML 被省略并非靠 `ignoreLogs` 压制，而是 `git-branch-workflow.md` 在代码块外写了一个非法的 `<text weight="medium">…</text>` 标签，`unsafe = false` 下整段被 Goldmark 丢弃，导致「注意」提示丢失；改为 Markdown 引用块 `> 注意：…` 保留原文。
- 修复后 `hugo --minify` 构建无任何 WARN。

### 改动文件

- `HugoMedia/layouts/_partials/head/meta.html`（修改）
- `HugoMedia/exampleSite/content/zh-hans/coding/git-branch-workflow.md`（修改）

### 验证结果

- `hugo --minify --noBuildLock` 构建通过，输出无 WARN / ERROR / deprecated。
- 检索确认主题内已无 `.LanguageCode` 与 `site.Sites` 残留，`.Sites` 均为 `hugo.Sites`。

### 遗留问题

- 无

### 下一步

- 无