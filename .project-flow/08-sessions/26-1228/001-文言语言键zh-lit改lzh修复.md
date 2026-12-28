---
session_id: "001-文言语言键zh-lit改lzh修复"
project_root: "/Users/schore/zscodes/Noogo_theme"
agent: "DeepSeek-V4-Pro"
git_branch: "main"
git_commit: "c060466"
changes: []
---

# 文言语言键 zh-lit 改 lzh 修复

- **时间**：2026-12-28
- **模型**：DeepSeek-V4-Pro
- **耗时**：约 30 分钟

### 用户输入

"执行修复，记录到 knowledge/, fix/, 归档以上的会话记录。"

### 模型输出

- 定位根因：文言语言页菜单项显示简体（默认语言 zh-hans 的翻译），而非 `i18n/zh-lit.toml` 里配置的繁体。语言键 `zh-lit` 不是合法 BCP 47 标签——`zh` 后的 `lit` 为 3 字母，既非 4 字母脚本代码（Hant/Hans），也非 2 字母或 3 位数字区域代码，`language.Make("zh-lit")` 返回 Und，Hugo 将翻译文件改以 `art-x-zh-lit` 前缀注册、与查找键 `zh-lit` 不匹配，i18n 查找落空、回退默认语言。该问题自首次添加文言起即存在，非后续改动引入（顺应用户「先排查最初正常、后被间接改动影响」的思路，回溯 git 历史确认键从添加起就是 `zh-lit`）。
- 修复：语言键改为文言标准语言代码 `lzh`（ISO 639-3 Literary Chinese），同步改语言配置、内容目录、i18n 文件名及所有引用该语言键的位置。

### 改动文件

- `HugoMedia/i18n/zh-lit.toml` → `HugoMedia/i18n/lzh.toml`（重命名，`git mv` 保留历史）
- `HugoMedia/exampleSite/content/zh-lit/` → `HugoMedia/exampleSite/content/lzh/`（重命名 12 个内容文件）
- `HugoMedia/exampleSite/hugo.toml`（修改：`[languages.zh-lit]` → `[languages.lzh]`、`[languages.zh-lit.params]` → `[languages.lzh.params]`、`contentDir` 改 `content/lzh`）
- `HugoMedia/layouts/_partials/features/flag.html`（修改：国旗映射 `"zh-lit"` → `"lzh"`）
- `HugoMedia/assets/js/features/comments.js`（修改：giscus 语言映射 `'zh-lit'` → `'lzh'`）
- `.project-flow/04-development/fix/2026-12-28-文言语言键zh-lit无效回退简体.md`（新增）
- `.project-flow/10-knowledge/technologies/hugo-i18n-language-key-bcp47-matching.md`（新增）
- `.project-flow/10-knowledge/glossary.md`（修改：新增 BCP 47、文言术语）
- `.project-flow/10-knowledge/kn-index.md`（修改：新增 technologies 条目 + 更新日期）
- `.project-flow/agent_lessons/26-1228-文言语言键zh-lit非BCP47静默回退默认语言.md`（新增）
- `.project-flow/agent_lessons/ls-index.md`（修改：新增 LESSON-0020 + 更新日期）
- `.project-flow/04-development/changelog.md`（修改：新增变更条目 + 更新日期）
- `.project-flow/04-development/current-state.md`（修改：最近完成 + 更新日期）
- `.project-flow/08-sessions/ss-index.md`（修改：新增 26-1228 条目 + 更新日期）

### 验证结果

- `cd HugoMedia/exampleSite && hugo --destination /tmp/hugomedia_verify` 构建通过，无报错。
- 构建产物 `/lzh/index.html` 菜单项显示繁体：首頁 / 文章 / 關於 / 編程 / 項目 / 合集；`<html lang="lzh">` 正确。
- 全局检索 `HugoMedia/` 目录确认无 `zh-lit` 残留。
- 验证完成后清理临时构建产物 `/tmp/hugomedia_verify`。

### 遗留问题

- 无

### 下一步

- 无