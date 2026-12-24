# Hugo 弃用 API 迁移（LanguageCode / Sites）

- **中文**：Hugo 弃用 API 迁移（LanguageCode / Sites）
- **English**：Hugo Deprecated API Migration (LanguageCode / Sites)

## 类型

技术 / 框架规范（Hugo 模板 API）

## 用途

Hugo 自 v0.156 / v0.158 起弃用部分模板 API，构建时输出 `WARN deprecated`，未来版本将移除：

- `.Language.LanguageCode`（v0.158 起弃用）→ 改用 `.Language.Locale`。
- `.Site.Sites` / `.Page.Sites`（v0.156 起弃用）→ 改用 `hugo.Sites`。

## 在本项目中的角色

- `layouts/_partials/head/meta.html` 的 `og:locale` / `og:locale:alternate` 取值改用 `.Language.Locale`（保留 `replaceRE "-" "_"` 归一化为 `xx_XX`）。
- 多语言站点遍历 `range site.Sites` 改用 `range hugo.Sites`（主题其它 partial 如 `lang-switch.html`、`lang-target.html`、`head/js.html` 早已统一为 `hugo.Sites`）。

## 选型理由

- 消除构建时的弃用警告，避免未来版本移除旧 API 后构建失败。
- 新 API 为官方弃用提示给出的直接替代（`.Language.Locale`、`hugo.Sites`），语义等价、迁移成本低。

## 关联

- 来源会话：26-1224-003（Hugo 弃用警告与原始 HTML 被省略修复）
- 关联知识：`technologies/hugo-sites-matrix-module-mount.md`