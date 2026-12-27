---
session_id: "001-requireFrontMatter改按title判定"
project_root: "/Users/schore/zscodes/Noogo_theme"
agent: "DeepSeek-V4-Pro"
git_branch: "main"
git_commit: "1bea163"
changes: ["m00-04-article-pin-require-frontmatter"]
---

# requireFrontMatter 改按 title 判定

- **时间**：2026-12-27
- **模型**：DeepSeek-V4-Pro
- **耗时**：约 20 分钟

### 用户输入

"改成判断 title 是否存在即可。理论上它可以cascade，但是实际过程中，不同文章使用同一标题的场景几乎不存在。并且把这一读文章和读标题的取舍，在代码中做简短注释。记录会话。"

### 模型输出

- front matter 判定由「读原始文件判 front matter 块（`os.ReadFile .File.Path` 读前 64 字符）」改为「以 `.Params.title` 非空判定」：`.Params` 是页面已解析进内存的属性，零 I/O、无需读文件。
- 取舍（已写入 `has-front-matter.html` 注释）：读原始文件可精确且不受 cascade 影响，但每文件至少一次 I/O；读 `.Params.title` 零 I/O，但 title 理论上可被 `cascade.params.title` 注入——「不同文章级联同一标题」实际几乎不存在，故接受此风险。不可用 `.Title`：无 title 时 Hugo 以文件名兜底生成、恒非空。
- `list-pages.html` 因无 I/O 无需缓存，由 `partialCached`（键 `.File.Path`）改回普通 `partial` 调用。

### 改动文件

- `HugoMedia/layouts/_partials/content/has-front-matter.html`（修改：改 `.Params.title` 判定 + 取舍注释）
- `HugoMedia/layouts/_partials/content/list-pages.html`（修改：`partialCached` → `partial`）
- `openspec/specs/front-matter-required/spec.md`（修改：判定口径改为 title）
- `.project-flow/10-knowledge/technologies/hugo-front-matter-detection-and-cascade.md`（修改：结论更新为 title 判定 + 接受 cascade 风险）
- `.project-flow/10-knowledge/kn-index.md`（修改：更新日期）
- `.project-flow/04-development/fix/2026-12-26-挂载文章requireFrontMatter过滤失效.md`（修改：追加后续更新说明）
- `.project-flow/04-development/changelog.md`（修改：新增变更条目）
- `.project-flow/04-development/current-state.md`（修改：最近完成）

### 验证结果

- `cd HugoMedia/exampleSite && hugo --minify` 构建通过（258/71/62/62/62/73），无 ERROR / WARN。
- 临时启用 `requireFrontMatter = true`（`--config hugo.toml,_tmp_rfm.toml`）并造一篇仅含 `date`、无 `title` 的文章 `_tmp_no_title.md`：构建后其唯一标记只出现在文章单页，不出现在 `posts/index.html` 列表与 RSS，普通含 title 文章（`code-optimization`）仍出现在列表；验证完成后移除临时样例并重新构建。

### 遗留问题

- `title` 理论上可被 `cascade.params.title` 注入，使无 title 页面伪装成有 title——已评估风险可接受，未做防护。

### 下一步

- 无