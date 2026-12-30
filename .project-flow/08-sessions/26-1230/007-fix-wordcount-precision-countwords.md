---
session_id: "007-fix-wordcount-precision-countwords"
project_root: "/Users/schore/zscodes/Noogo_theme"
agent: "DeepSeek-V4-Pro"
git_branch: "main"
git_commit: "c4c7221"
changes: []
---

# 修正文章字数统计精确到字

> 本轮会话记录：承接 005 把字数统计从 `.WordCount` 改为 `.FuzzyWordCount` 后，用户反馈「字数目前精确到百字」，遂实测 Hugo v0.168.0 三套字数口径，确认 `.FuzzyWordCount` 实为 `.WordCount` 向上取整到百（且不识别 CJK），改用内建 `countwords .Plain` 做到精确到字，并将结论沉淀至知识库。

- **时间**：2026-12-30
- **模型**：DeepSeek-V4-Pro
- **耗时**：约 20 分钟

### 用户输入

1. "字数统计目前精确到百字，能够再精确一些吗？"
2. "把这一结论记录到 Knowledge/，归档会话。"

### 模型输出

- **根因**：005 认为 `.FuzzyWordCount` 对 CJK 按单字计，实则不然。本机 Hugo v0.168.0 实测三套口径对同一内容的行为：

  | 方法 | 250 连续汉字 | 50 汉字 + "hello world" | 纯英文 3 词 |
  |---|---|---|---|
  | `.WordCount` | 1 | 3 | 3 |
  | `.FuzzyWordCount` | 100 | 100 | 100 |
  | `countwords .Plain` | 250 | 52 | 3 |

  结论：`.WordCount` 仅按空格分词（CJK 整段算 1 词）；`.FuzzyWordCount` 本质是 `.WordCount` 向上取整到百（`ceil(n/100)×100`，如 3→100、99→100、101→200、199→200、201→300），既低估 CJK 又只精确到百字——这正是「精确到百字」的来源；`countwords` 是 Hugo 模板内建函数，对 CJK 逐字、对空格分隔语言逐词，可精确到字。
- **修复**：文章页阅读栏与首页/列表卡片两处字数统一由 `.FuzzyWordCount` 改为 `countwords .Plain`（卡片为 `countwords $page.Plain`），输入取 `.Plain`（渲染后去 HTML 标签的纯文本）而非 `.RawContent`，以排除 Markdown 语法与标签干扰；阅读时长仍按 265 字/分向上取整自算，两端口径保持一致。

### 改动文件

- `HugoMedia/layouts/_partials/features/reading.html`（`.FuzzyWordCount` → `countwords .Plain`，更新顶部注释）
- `HugoMedia/layouts/_partials/cards/card-xhs.html`（`$page.FuzzyWordCount` → `countwords $page.Plain`，更新注释）
- `.project-flow/10-knowledge/technologies/hugo-word-count-methods.md`（新增：三套字数口径实测结论）
- `.project-flow/10-knowledge/kn-index.md`（登记新条目、更新日期）

### 验证结果

- 开发服务器（localhost:1515）渲染：文章页 `code-optimization` 由 100 字变为 `618 字 · 3 分钟`。
- 同一篇文章在文章页与 posts 列表卡片均显示 `618 字 · 3 分钟`，两端口径一致。
- 首页卡片字数为精确值（396 / 200 / 429 / 332 / 228 / 12507 字等），其中 12507 字对应长文《AIPET 设计方案》，属真实计数。
- `reading.html` 与 `card-xhs.html` 无模板/诊断报错。

### 遗留问题

- `.FuzzyWordCount` 的「向上取整到百」行为与 Hugo 版本相关；后续若升级 Hugo 需复查三套口径是否变化，且本知识条目已记录 v0.168.0 实测值。

### 下一步

- 无待办；字数已精确到字、双端口径一致，结论已沉淀知识库并归档本会话。