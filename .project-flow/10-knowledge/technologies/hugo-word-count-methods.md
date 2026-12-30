# Hugo 字数统计方法（WordCount / FuzzyWordCount / countwords）

- **中文**：Hugo 字数统计方法（WordCount / FuzzyWordCount / countwords）
- **English**：Hugo Word Count Methods (WordCount / FuzzyWordCount / countwords)

## 类型

技术 / 框架规范（Hugo 模板 API）

## 用途

Hugo 提供三套「字数」统计口径，行为差异巨大。以下为 v0.168.0 实测结果：

| 方法 | 250 个连续汉字 | 50 汉字 + "hello world" | 纯英文 3 词 | 结论 |
|---|---|---|---|---|
| `.WordCount` | 1 | 3 | 3 | 仅按空格分词；CJK 无空格整段只算 1 词，严重低估 |
| `.FuzzyWordCount` | 100 | 100 | 100 | 本质是 `.WordCount` 向上取整到百（`ceil(n/100)×100`），且不识别 CJK |
| `countwords .Plain` | 250 | 52 | 3 | CJK 逐字 + 空格分隔语言逐词，精确到字 |

要点：

- `.FuzzyWordCount` 并非「CJK 单字计数」，而是 `.WordCount` 的百位向上取整：3→100、99→100、101→200、199→200、201→300。
- `countwords` 是 Hugo 模板内建函数，对 CJK 字符逐字计数、对空格分隔语言按词计数，是中文站点字数的准确口径。
- `countwords` 的输入应取 `.Plain`（渲染后去除 HTML 标签的纯文本），而非 `.RawContent`（含 Markdown 语法），以免把 `#`、`**`、`[]()` 等语法符号计入字数。
- Hugo 内置 `.ReadingTime` 依赖 `.WordCount`，对 CJK 同样失真，需联动修正。

## 在本项目中的角色

- `layouts/_partials/features/reading.html`（文章页阅读栏）与 `layouts/_partials/cards/card-xhs.html`（卡片封面 meta）的字数统一由 `.FuzzyWordCount` 改为 `countwords .Plain` / `countwords $page.Plain`，两端口径完全一致。
- 阅读时长按 Hugo 内置固定读速 265 字/分向上取整自算（`div (add $words 264) 265`，即 `ceil(n/265)`），不再依赖内置 `.ReadingTime`。

## 选型理由

- `.WordCount` 与 `.FuzzyWordCount` 对 CJK 均失真：前者低估、后者只精确到百字，无法满足「精确到字」的展示需求。
- `countwords .Plain` 精确且为官方内建函数，无需自定义算法；取 `.Plain` 作为输入可同时排除 Markdown 语法与 HTML 标签干扰。

## 关联

- 来源会话：26-1230-007（修正文章字数统计精确到字）
- 关联知识：`technologies/hugo-deprecated-api-migration.md`（同为 Hugo 模板 API 行为记录）