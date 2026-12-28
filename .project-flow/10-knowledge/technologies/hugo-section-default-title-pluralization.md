# Hugo 缺失 _index.md 的 section 默认标题复数化

- **中文**：Hugo 缺失 `_index.md` 的 section 默认标题复数化
- **English**：Hugo Section Default Title Pluralization

## 类型

技术 / 框架机制（Hugo 内容解析）

## 用途

说明 Hugo 对未显式声明 `_index.md` 的 section 目录如何生成默认标题——目录名自动「去尾缀 + 复数化」，导致面包屑等基于 section 页面 `.Title` / `.LinkTitle` 的位置显示复数化名称（如 `coding` → `Codings`），与左侧导航菜单（取 `site.Menus.main` + i18n）不一致。

## 机制（Hugo v0.168.0）

- section 目录无 `_index.md` 时，Hugo 仍为该 section 生成一个「隐式页面」，其 `.Title` / `.LinkTitle` 由目录名自动生成：去掉常见复数尾缀后复数化（`coding` → `Codings`）。
- `.LinkTitle` 无显式 `linkTitle` 时回退 `.Title`，两者均未定义时使用 Hugo 自动生成值，故面包屑与其它读取 section `.LinkTitle` 的位置都会拿到复数化标题。
- 面包屑与左侧导航的数据源相互独立：面包屑经 `breadcrumb-chain.html` 递归收集祖先链、取 section 页面 `.LinkTitle`；左侧导航取 `site.Menus.main` 的 `identifier` + i18n 翻译键 `.Name`。两者无任何代码关联，故「面包屑显示 Codings 而菜单显示 Coding」并不冲突。

## 修复方式

为需要自定义标题的 section 目录补建 `_index.md` 并显式声明 front matter `title`（可另配 `linkTitle` 控制面包屑/链接标题）。本项目为三语言的 `coding/` 目录各补建 `_index.md`：

| 目录 | title |
|---|---|
| `content/en/coding/_index.md` | `Coding` |
| `content/zh-hans/coding/_index.md` | `编程` |
| `content/lzh/coding/_index.md` | `編程` |

## 在本项目中的角色

- 修复面包屑第二级显示 `Codings`（复数）与左侧导航不一致的问题，根因即 `coding/` section 缺失 `_index.md`。

## 关联

- 来源会话：`08-sessions/26-1228/004-面包屑第二级来源调研与coding目录补齐.md`
- 关联修复：`04-development/fix/2026-12-28-面包屑第二级显示复数Codings.md`