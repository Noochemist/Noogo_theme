# Hugo v0.168 模板目录规范

- **中文**：Hugo v0.168 模板目录规范
- **English**：Hugo Template Layout Spec (v0.168)

## 类型

技术 / 框架规范（Hugo 模板系统）

## 用途

定义 Hugo v0.168 主题的 `layouts/` 顶层结构与命名约定，取代旧版 `_default/` 子目录 + `single.html` / `list.html` 布局体系：

- **顶层 `layouts/` 根目录**直接放置 `baseof.html`、`home.html`、`page.html`、`section.html`、`taxonomy.html`、`term.html`。
- **不再使用 `_default/` 子目录**（旧版放 `_default/single.html`、`_default/list.html`、`_default/rss.xml` 的写法废弃）。
- **`page.html` = 旧 `single.html`**（kind=page 的定向布局）；**`section.html` = 旧 `list.html`**。
- `single.html` / `list.html` **仅作为 Hugo 默认布局 fallback 存在，不应主动创建**——这是 v0.168 的关键语义：kind 定向布局收敛到根级命名文件，模板查找不再依赖 `_default/` 层级。

## 在本项目中的角色

- 本主题 `layouts/` 结构：根级 `baseof.html` / `home.html` / `page.html` / `section.html` / `taxonomy.html` / `term.html`；`_markup/`（render hooks：`render-codeblock.html` / `render-table.html` 等）、`_partials/`（可复用 partial）、`_shortcodes/`（自定义 shortcode，命名用描述性短名如 `audio`、`callout`，不加 `layout_` 前缀）。
- **多风格分发**：根级模板经 `partial (printf "%s/%s-%s.html" $kind $kind $style)` 分发到 `_partials/home/home-xhs.html` 等风格层；子组件同理（`_partials/nav/nav-{style}.html`、`cards/card-{style}.html`、`section/section-{style}.html`）。
- **未实现风格显式回退**：根级声明 `$implemented := slice "xhs"`，不在清单一律回退 `xhs`——Hugo 找不到模板会直接报错、无静默回退，显式回退避免报错。
- **RSS 根级输出**：home/section/taxonomy/term 各自独立 `*.rss.xml`，接收 Page 对象（`.RegularPages` 取下辖页面）；`[outputs]` 声明 `"RSS"`，`[services.rss] limit` 控条数。
- `_partials/terms.html` 是**可复用 partial**（渲染某页所属术语清单），不是 `_default/terms.html` 布局（后者已废弃）。

## 选型理由

- v0.168 把 kind 定向布局收敛到顶层命名文件，与 Hugo 模板查找顺序（template lookup order）语义对齐，消除 `_default/` 层级带来的「到底命中哪个文件」的歧义。
- `single.html` / `list.html` 只作为 Hugo 内置默认 fallback，减少「网页无意间命中默认布局」的隐性行为，便于排查与表单化。
- 多风格分发 + 显式回退让「五种社交风格一键切换」的模板矩阵可维护、可预测。

## 关联

- 关联规范：`.prompt/hugo_coding_conventions.md` §2（本主题编码基线在此落盘）
- 来源会话：26-1219-规范同步与无限滚动开关修复