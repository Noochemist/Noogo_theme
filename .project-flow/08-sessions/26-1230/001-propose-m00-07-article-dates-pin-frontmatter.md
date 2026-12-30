---
session_id: "001-propose-m00-07-article-dates-pin-frontmatter"
project_root: "/Users/schore/zscodes/Noogo_theme"
agent: "DeepSeek-V4-Pro"
git_branch: "main"
git_commit: "20f3ed8"
changes: ["m00-07-article-dates-pin-frontmatter"]
---

# 001-propose-m00-07-article-dates-pin-frontmatter

- **时间**：2026-12-30
- **模型**：DeepSeek-V4-Pro
- **耗时**：约 40 分钟（估算）

### 用户输入

"阅读agents.md了解项目大致结构和工作流程"

"查看 archetypes/default.md"

"其中4个日期变量，created, date, published, lastmod 分别代表写作、完成、发布、更新。"

"实现变量在代码中的作用：1. 当这些日期的值不为空的少于两个时，在文章页面，作者之后，展现这两个非空的日期，形如 author•完成 2026-11-01•发布 2026-12-01 2. 当这些日期有三个以上不为空时，选择最大和最小的两个，如author•写作 2026-10-25•更新 2026-12-30 格式采用代码中原有的格式，包括后面是阅读和字数统计。"

"关于pin和pin_all两个置顶变量：1. 不改变它们的作用逻辑 2. 新增，它们的值为-1时，等同变量不存在。"

"把Front matter 改成YAML格式。"

"Propose change，注意延续archive 中 change 的命名规则。"

"归档会话"

### 模型输出

- 调研：读取 AGENTS.md 确认项目级工作流程与会话归档义务；确认 `openspec/config.yaml` 的变更命名规则（目录名两位数字前缀）、`milestones.md` 当前处于 M00 阶段，据此将变更命名为 `m00-07-article-dates-pin-frontmatter`（延续 archive 中 `m00-01`~`m00-06` 序列）。
- 现状梳理：文章页 postmeta 位于 `page-xhs.html` 第 26 行附近，硬编码 `作者 · {{ .Date }}`，其后接阅读/字数统计；置顶逻辑集中在 `pin-value.html`（用 `isset .Params "pin"/"pin_all"` 判定）；主题与 exampleSite 两处 `archetypes/default.md` 为 TOML；i18n 六个语言文件。
- 交付 OpenSpec 规划产物（spec-driven schema，全部通过校验）：
  - `proposal.md`：三个核心变更——四日期显示规则、pin/pin_all 的 `-1` 哨兵、front matter 转 YAML。
  - `specs/article-dates/spec.md`：新增能力，5 个需求（四日期语义、≤2 全显、≥3 取最早最晚、标签与格式、archetype YAML）。
  - `specs/article-pinning/spec.md`：修改能力，2 个需求追加 `pin`/`pin_all` 值为 `-1` 等同未声明的场景。
  - `design.md`：6 项技术决策——新增 `content/postmeta-dates.html` partial；`.Params.<key>` 检测非空 + `.Date`/`.Lastmod`/`time.AsTime` 取值；`.Unix()` 排序并「≤2 全显 / ≥3 取首尾」；i18n 新增 `articleCreated/articleCompleted/articlePublished/articleUpdated` 四键；`pin-value.html` 源头过滤 `-1`；archetype 转 YAML。
  - `tasks.md`：6 组 16 项任务，逐项带验证方式。
- 严格校验：`openspec validate "m00-07-article-dates-pin-frontmatter" --strict` 通过（初次因 RFC 2119 警告未过，已在各需求描述补 `MUST` 关键词后通过）。

### 改动文件

- `openspec/changes/m00-07-article-dates-pin-frontmatter/proposal.md`（新增）
- `openspec/changes/m00-07-article-dates-pin-frontmatter/design.md`（新增）
- `openspec/changes/m00-07-article-dates-pin-frontmatter/tasks.md`（新增）
- `openspec/changes/m00-07-article-dates-pin-frontmatter/specs/article-dates/spec.md`（新增）
- `openspec/changes/m00-07-article-dates-pin-frontmatter/specs/article-pinning/spec.md`（新增）

### 验证结果

- `openspec validate "m00-07-article-dates-pin-frontmatter" --strict` 返回 `Change 'm00-07-article-dates-pin-frontmatter' is valid`，规划产物通过严格校验。

### 遗留问题

- `.Params.date` / `.Params.lastmod` 是否被 Hugo 暴露为顶层字段，需在 apply 阶段用实际渲染验证；若为空则回退为对 `date`/`lastmod` 恒存在处理（不影响 spec 的对外行为，仅实现细节）。
- 尚未进入 apply，代码与 archetype 均未改动。

### 下一步

- 按 `tasks.md` apply `m00-07-article-dates-pin-frontmatter`：i18n 新增四键、新增 `postmeta-dates.html`、接入 `page-xhs.html`、改造 `pin-value.html`、两处 archetype 转 YAML。