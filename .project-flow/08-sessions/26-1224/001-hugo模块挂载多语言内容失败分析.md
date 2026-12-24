---
session_id: "001-hugo模块挂载多语言内容失败分析"
project_root: "/Users/schore/zscodes/Noogo_theme"
agent: "DeepSeek-V4-Pro"
git_branch: "main"
git_commit: "8110c8e"
changes: []
---

# Hugo 模块挂载多语言内容失败分析

- **时间**：2026-12-24
- **模型**：DeepSeek-V4-Pro
- **耗时**：约 20 分钟

### 用户输入

"已解决.
新问题:
[[module.imports]]
path = 'github.com/noochemist/diary'

[[module.imports.mounts]]
source = 'Blog/articles'
target = 'content/zh-hans'

[[module.imports.mounts]]
source = 'Blog/diary'
target = 'content/en/diary'

这样写，为什么文章挂不到相应的语言界面
中文地址会形如
http://localhost:1313/zh-hans/article/
而不是正常的 http://localhost:1313/article/
面包屑导航是 首页>Zh-Hans>，只有两级，没有后面的文章名称。

英文地址会形如 http://localhost:1313/en/diary/
但是是出现在中文语言界面，而不是英文语言界面。
面包屑导航是 首页>Ens>，只有两级，没有后面的文章名称。

分析原因、归档会话。"

### 模型输出

- 根因：Hugo 模块挂载中，内容的「语言归属」由挂载项上的语言配置（新版为 `sites.matrix.languages`，旧版为 `lang` 字段）决定，而不是 `target` 路径里的语言目录名。当前只在 `target` 写了 `content/zh-hans`、`content/en/diary`，未指定语言，于是 Hugo 把 `zh-hans`、`en` 当成普通内容段落（section）名，内容全部落入默认语言，未挂到对应语言界面。
- 症状对应：中文 `/zh-hans/article/`（`zh-hans` 成了 section 名而非语言）；英文 `/en/diary/` 出现在中文界面（`en` 成了 section 名、内容未关联英文）；面包屑 `首页>Zh-Hans`、`首页>Ens`（语言键被当作 section 显示）。
- 修复：为每个挂载用 `sites.matrix` 指定语言归属，`target` 改回 `content`（语言交给 `sites.matrix.languages`，段落用 `target` 子目录保留）：
  - `[[module.imports.mounts]] source = 'Blog/articles' target = 'content/articles'` + `[module.imports.mounts.sites.matrix] languages = ["zh-hans"]`
  - `[[module.imports.mounts]] source = 'Blog/diary' target = 'content/diary'` + `[module.imports.mounts.sites.matrix] languages = ["en"]`
- 前提：站点需配置 `defaultContentLanguage = 'zh-hans'`，中文才会是无前缀默认语言（`/article/`）。
- 更正（2026-12-24）：本会话原始建议是在挂载项上写 `lang = 'zh-hans'`；新版 Hugo 已废弃挂载上的 `lang` 字段、直接写会报错，正确做法为使用 `sites.matrix.languages`（详见 `10-knowledge/technologies/hugo-sites-matrix-module-mount.md`）。

### 改动文件

- 无

### 验证结果

- 未运行构建；本任务为根因分析与归档，无代码改动，待用户在真实站点按 `sites.matrix` 挂载方式修正后验证。

### 遗留问题

- 真实站点 `hugo.toml` 的挂载尚未按方案修改，需用户自行修改并构建验证 URL 与语言界面。

### 下一步

- 用户按修复方案调整站点挂载，反馈 `/article/` 与 `/en/diary/` 及语言界面的验证结果。