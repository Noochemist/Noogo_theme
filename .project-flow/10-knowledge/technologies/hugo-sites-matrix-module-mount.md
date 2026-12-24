# Hugo 站点矩阵与模块挂载语言映射

- **中文**：Hugo 站点矩阵（sites matrix）与模块挂载语言映射
- **English**：Hugo Sites Matrix and Module Mount Language Mapping

## 类型

技术 / 框架规范（Hugo 模块系统 · 多语言）

## 用途

Hugo 的 sites matrix 是一个控制「某份内容 / 模板 / 资源应为哪些 site 生成」的配置对象，维度为 `languages`（语言）、`roles`（角色）、`versions`（版本）。它既可定义在内容 front matter 的 `sites.matrix` 中，也可定义在文件挂载（module mount）中。

在 module mount 中，用 `[module.imports.mounts.sites.matrix]` 下的 `languages` 指定该挂载归属的语言。**新版 Hugo 已废弃挂载项上的 `lang` 字段，直接写 `lang` 会报错**，应改用 `sites.matrix.languages`。

## 在本项目中的角色

用于把外部模块（如 diary 仓库）的 `Blog/articles`、`Blog/diary` 目录按语言挂载到对应语言站点的 `content/` 下：

```toml
[[module.imports]]
path = 'github.com/noochemist/diary'

[[module.imports.mounts]]
source = 'Blog/articles'
target = 'content/articles'
[module.imports.mounts.sites.matrix]
languages = ["zh-hans"]

[[module.imports.mounts]]
source = 'Blog/diary'
target = 'content/diary'
[module.imports.mounts.sites.matrix]
languages = ["en"]
```

要点：

- `target` 写回 `content/`（段落名保留为子目录），语言归属交给 `sites.matrix.languages`，**不要再在 `target` 里写 `content/zh-hans` 之类**。
- `[module.imports.mounts.sites.matrix]` 是 TOML 子表，挂到最近一个 `[[module.imports.mounts]]` 数组元素上；多个挂载需各自声明自己的 matrix 子表。
- 站点仍需配置 `defaultContentLanguage = 'zh-hans'`，默认语言才会无前缀（`/article/` 而非 `/zh-hans/article/`）。

## 选型理由

- 旧版挂载上的 `lang` 字段在新版 Hugo 中被 sites matrix 取代（直接写会报错）；sites matrix 用「语言 × 角色 × 版本」三维统一表达内容归属，语义更完整、可扩展（同一内容可按角色/版本细分到不同 site）。
- 语言归属从 `target` 路径中剥离，避免「目录名既是段落又是语言」的歧义（否则 `zh-hans`、`en` 会被当成普通 section 名，内容落入默认语言）。

## 关联

- 来源会话：26-1224-001（Hugo 模块挂载多语言内容失败分析，原始建议 `lang` 已更正）
- 关联知识：`technologies/hugo-v0.168-template-layout.md`（同主题 Hugo 规范）