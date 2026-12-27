# Bug 修复记录

## 问题

模块挂载文章不受 `requireFrontMatter` 开关控制

- **日期**：2026-12-26
- **关联 change**：`m00-04-article-pin-require-frontmatter`（已归档，本次为归档后缺陷修复）

## 现象

取消主题 `hugo.toml` 中 `[[module.mounts]]` 的挂载注释后，模块里的文章被加载进站点，但其中大量**没有 front matter** 的文章仍然正常显示在列表页与 RSS；而本地 `content` 目录下的无 front matter 文章能被 `requireFrontMatter = true` 正确过滤。即挂载文章绕过了 front matter 过滤。

## 根因

- 主题 `has-front-matter.html` 用 `os.ReadFile .File.Filename` 读取源文件。`os.ReadFile` 只接受 Hugo 虚拟文件系统的相对路径（`.File.Path`）；而挂载文章的 `.File.Filename` 是项目根之外的绝对路径（如 `/外部目录/posts/mounted.md`），传给 `os.ReadFile` 会**静默返回空字符串**。
- 读取为空时命中既有兜底逻辑——「保守视为有 front matter」→ 返回 `true`，于是所有挂载文章都被保留，过滤完全失效。
- 本地 `content` 文章 `.File.Filename` 落在项目内、能被解析，故过滤正常，造成「本地生效、挂载失效」的假象。

## 修复

- `HugoMedia/layouts/_partials/content/has-front-matter.html`：读取路径由 `.File.Filename` 改为 `.File.Path`（挂载相对路径，Hugo 虚拟文件系统可解析项目根外的挂载内容）；`with .File` 作用域内改为 `.Path`。同时 `os.ReadFile` 全量读取后仅取前 64 字符做前缀判断，用 `strings.Substr $raw 0 64`（该函数对短字符串宽容、越界自动收敛，不报错）配合 `trim` 后前缀 `---` / `+++` / `{` 判定，最小化处理量。
- `HugoMedia/layouts/_partials/content/list-pages.html`：`partial` 改为 `partialCached "content/has-front-matter.html" . .File.Path`，以 `.File.Path` 为缓存键，同一内容文件在 home / section / term / RSS 多列表间只读一次，消除重复 I/O。

## 验证

- `cd HugoMedia/exampleSite && hugo --minify` 构建通过，无 ERROR / WARN。
- 在 exampleSite 临时造样例验证：一篇含 front matter 的 `zzz-withfm.md`、一篇无 front matter 的 `zzz-nofm.md`；构建后 RSS 与分节列表均含 `zzz-withfm`、均不含 `zzz-nofm`（无 front matter 文章被过滤），两篇单页均正常渲染；验证完成后已移除临时样例并重新构建。
- 此前已用最小 Hugo 站点（`/tmp`）复现并确认：挂载文章 `.File.Filename` 为项目根外绝对路径时 `os.ReadFile` 返回空，改用 `.File.Path` 后可正常读取。

## 后续更新（2026-12-27）

本修复的「读原始文件」判定方案后续被替换为更简单的 `.Params.title` 非空判定：读原始文件虽精确、cascade 免疫，但需文件 I/O 与挂载路径处理；`.Params.title` 零 I/O、实现极简，且「不同文章级联同一标题」实际几乎不存在，cascade 注入 title 的风险可接受。`has-front-matter.html` 改为 `with .Params.title`，`list-pages.html` 由 `partialCached` 改回普通 `partial`（无 I/O、无需缓存）。详见 `08-sessions/26-1227/001-requireFrontMatter改按title判定.md`。