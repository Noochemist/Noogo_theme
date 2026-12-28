# Hugo i18n 语言键 BCP 47 匹配与回退

- **中文**：Hugo i18n 语言键 BCP 47 匹配与回退
- **English**：Hugo i18n Language Key BCP 47 Matching and Fallback

## 类型

技术 / 框架规范（Hugo 多语言与 i18n）

## 用途

Hugo 按翻译文件名（去掉 `.toml`）解析语言标签并注册翻译函数，页面渲染时按当前语言键查找对应翻译。语言键必须是合法的 BCP 47 语言标签，否则翻译文件无法被匹配，静默回退到默认语言的翻译。

- 合法标签示例：`zh-hans`（`hans` 为 4 字母脚本）、`zh-Hant`、`en`、`fr`、`lzh`（ISO 639-3 文言）。
- 非法标签示例：`zh-lit`、`zh-foo`——`zh` 后的 `lit`/`foo` 为 3 字母，既非 4 字母脚本代码，也非 2 字母或 3 位数字区域代码，`language.Make` 返回 `Und`。

## 在本项目中的角色

- 文言语言键由非法的 `zh-lit` 改为标准语言代码 `lzh`（Literary Chinese / 文言），使 `i18n/lzh.toml` 能被正确匹配，菜单项恢复繁体显示。
- 涉及 `exampleSite/hugo.toml` 语言配置、`content/lzh/` 内容目录、`i18n/lzh.toml`、`flag.html` 国旗映射、`comments.js` giscus 语言映射。

## 选型理由

- `lzh` 是 ISO 639-3 规定的文言（Literary Chinese）标准语言代码，是「文言」最规范、唯一被广泛认可的 BCP 47 表达。
- `zh-lit` 中的 `lit` 无法作为任何 BCP 47 子标签类型（非脚本、非区域、非变体），从最初就无法被 Hugo 匹配；改 `lzh` 后翻译加载恢复正常，且 URL 路径 `/lzh/` 更简洁规范。

## 关联

- 来源会话：26-1228-001（文言语言键 zh-lit 改 lzh 修复）
- 关联知识：`technologies/hugo-sites-matrix-module-mount.md`