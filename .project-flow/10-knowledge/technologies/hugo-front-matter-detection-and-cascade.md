# Hugo front matter 检测与 cascade 相互作用

- **中文**：Hugo front matter 检测与 cascade 相互作用
- **English**：Hugo Front Matter Detection and the Cascade Mechanism

## 类型

技术 / 框架机制（Hugo 内容解析）

## 用途

说明「用 `.Params.title` 判定某页是否声明了 front matter」的可靠性边界——`.Params.title` 是页面已解析进内存的属性、零 I/O 可直接判定；但 `title` 理论上可被 Hugo 的 cascade 机制注入，使无 front matter 的页面伪装成「有 front matter」。本项目权衡后接受该风险（「不同文章级联同一标题」实际几乎不存在）。

## 实测依据（Hugo v0.168.0）

| 内容文件 | `.Params`（`printf "%#v"`） |
|---|---|
| 无 FM | `{draft:false, iscjklanguage:false}` |
| 空 FM（`---\n---`） | `{draft:false, iscjklanguage:false}` ← 与无 FM 完全相同 |
| 有 `title` + `date` | `{date, draft, iscjklanguage, lastmod, publishdate, title}` |

- Hugo **无条件注入** `draft`、`iscjklanguage`（中英文内容均注入）；声明 `date` 时再派生 `lastmod`、`publishdate`。
- 「无 FM」与「空 FM 块」经 Hugo 解析后 `.Params` 完全一致，无法区分。
- `cascade`（站点配置 `[cascade.params]` 或 `_index.md` 的 `cascade`）会把 `params` 下**任意键**注入后代页面 `.Params`；实测 `cascade.params.{author, title, date}` 全部进入无 FM 页面，`.Title` / `.Date` / `.Params.author` 均被改写。
- 用户自己 front matter 的字段会覆盖 cascade 同名字段（页面级优先）。
- `draft: true` 页面不进 `RegularPages`（默认不发布），故「只有 `draft` 一个键」的边界在列表过滤中不存在。

## 判定方案对比

| 方案 | 可行性 |
|---|---|
| `.Params` 非空 / `with .Params` | 不可行：无 FM 页面也有注入键 `draft`/`iscjklanguage`，恒非空 |
| `.Params` 黑名单（黑掉 `draft`/`iscjklanguage`/`lastmod`/`publishdate`） | 不可行：黑名单键与合法字段重叠（用户可只写 `lastmod`）；且 cascade 注入任意键直接绕开黑名单 |
| `.Params.title` 非空（本项目采用） | 可行但非绝对精确：`title` 理论上可被 `cascade.params.title` 注入；但「不同文章级联同一标题」实际几乎不存在，权衡后接受 |
| `os.ReadFile` 读原始文件（原方案，已弃用） | 精确且 cascade 免疫，但每文件至少一次 I/O，且需处理挂载路径（`.File.Path` 而非 `.File.Filename`） |

结论：项目最终采用 `.Params.title` 非空判定——零 I/O、无需读文件、实现极简；代价是理论上的 cascade 注入风险（已在代码注释中说明取舍）。**不可用 `.Title`**：无 title 时 Hugo 以文件名兜底生成 `.Title`、恒非空，无法用于判定。

## 在本项目中的角色

- `requireFrontMatter` 特性依赖此判定，实现见 `_partials/content/has-front-matter.html`（`with .Params.title` 非空判定，无 I/O，内置「读文章 vs 读标题」取舍注释）与 `_partials/content/list-pages.html`（普通 `partial` 调用，跨 home / section / term / RSS 复用）。
- 原 `os.ReadFile .File.Path` 读原始文件方案（含 `partialCached` 缓存）已按此结论弃用。

## 选型理由

- 读原始文件虽精确、cascade 免疫，但需文件 I/O 与挂载路径处理，实现与维护成本更高；`partialCached` 虽能压低 I/O 仍无法完全消除。
- `.Params.title` 零 I/O、实现极简；cascade 注入 title 的「不同文章级联同一标题」场景实际几乎不存在，风险可接受。综合采用 `.Params.title` 判定。

## 关联

- 关联经验：`agent_lessons/26-1226-挂载内容osReadFile路径与Substr截断.md`（LESSON-0019）
- 来源会话：`08-sessions/26-1226/009-挂载文章requireFrontMatter过滤失效修复.md`、`08-sessions/26-1227/001-requireFrontMatter改按title判定.md`