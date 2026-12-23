# Agent 工作约定

> 模板位置：`.project-flow/.templates/AGENTS.md`
> 使用方式：复制到项目根目录作为 `AGENTS.md`，作为每次任务的执行入口。
> 本文件负责项目级全局任务；`openspec/config.yaml` 只保留 OpenSpec change 级规则。

## 1. 职责边界

| 位置 | 负责内容 |
|---|---|
| `.project-flow/` | 跨 change 的项目级规划、架构、决策、质量、会话、报告与知识 |
| `openspec/` | 单个 change 的 `proposal/specs/design/tasks` 与归档后的规格 |
| 代码目录 | 具体实现、运行与验证 |
| `AGENTS.md` | 每次任务必须遵守的工作流程与维护义务 |
| `.project-flow/agent_lessons/` | 疑难经验库（`ls-index.md` 索引 + 一条一文件，文件名含日期与经验名称） |

原则：

- 全局性内容写入 `.project-flow/`，不要塞进单个 change 的 artifacts。
- change 级内容写入 `openspec/changes/<change>/`，不要在此重复维护。
- Change 目录命名遵循 `openspec/config.yaml` 中的 `【Change 目录命名】`；本文件不重复该规则。

## 2. 开工前必做

每个任务开始前按以下顺序执行：

1. 读取本文件与 `.project-flow/PM-README.md`，确认当前项目级约定。
2. 判断任务层级：
   - 全局目标/路线图/架构/决策/质量/知识 → `.project-flow/`
   - 单个变更的规格、设计、任务 → `openspec/changes/<change>/`
   - 代码实现与验证 → 对应代码目录
3. 按需加载文档，不要一次性读取整个 `.project-flow/`：
   - 需求与排期 → `01-planning/`
   - UI/UX 设计 → `02-design/`
   - 架构与数据模型 → `03-architecture/`
   - 当前状态与待办 → `04-development/`
   - 历史决策 → `05-decisions/ADR/`
   - 测试与已知问题 → `06-quality/`
   - 文档结构 → `07-documentation/`
   - 对外用户文档 → `11-docs/`
   - 会话归档 → `08-sessions/`
   - 报告 → `09-reports/`
   - 术语与经验 → `10-knowledge/`
   - 疑难经验 → `agent_lessons/`（先读索引，命中后只读对应经验文件）
4. 查阅 `.project-flow/agent_lessons/ls-index.md`，按编号 / 经验名称 / 标签定位，命中后只读对应经验文件，避免多读与重复踩坑。
5. 涉及 OpenSpec 实施时，查看 `openspec list` 与当前 change 的 `tasks.md`，只处理未完成项。

若 `.project-flow/` 尚未初始化：

- 告知用户执行 `python3 .project-flow/.scripts/project_init.py`（可用 `--dry-run` 预览、`--force` 覆盖）。
- 不要自行执行该脚本，除非用户明确要求。

## 3. 执行中约定

### 3.1 全局性任务归属

以下内容必须写入 `.project-flow/` 对应位置，而不是写进单个 change：

| 内容 | 目标文件/目录 |
|---|---|
| 全局目标、范围、需求 | `.project-flow/01-planning/overview.md`、`requirements.md` |
| 全局路线图与里程碑 | `.project-flow/01-planning/roadmap.md`、`milestones.md` |
| UI/UX 设计工程（产品需求、信息架构、交互、视觉、动效、交付） | `.project-flow/02-design/` |
| 系统架构、技术栈、目录结构、数据模型、接口 | `.project-flow/03-architecture/` |
| 技术决策记录（ADR） | `.project-flow/05-decisions/ADR/` |
| 测试与质量 | `.project-flow/06-quality/` |
| 开发过程记录 | `.project-flow/04-development/` |
| 文档管理 | `.project-flow/07-documentation/` |
| 会话归档 | `.project-flow/08-sessions/` |
| 自动生成的报告 | `.project-flow/09-reports/` |
| 术语、概念、技术、模式、实践与参考 | `.project-flow/10-knowledge/` |
| 对外发布的用户使用文档 | `.project-flow/11-docs/` |

### 3.2 OpenSpec 边界

- `proposal` 只描述当前 change 的范围；涉及全局路线图时引用 `.project-flow/01-planning/roadmap.md`，不要复制全文。
- `design` 只记录 change 级设计；架构级决策写入 `.project-flow/03-architecture/`，ADR 写入 `.project-flow/05-decisions/ADR/`。
- `tasks` 要小、按依赖排序，并写明验证方式。
- Apply 时以 `tasks.md` 的 checkbox 为进度依据；已勾选任务不要重做，除非用户明确要求。
- 新增行为必须落到新的 `- [ ]` 任务上。

### 3.3 命令与检索纪律

- 先分析、后命令；优先阅读已有文档和语义定位，避免重复扫盘。
- 命令要精确、范围要小；同一失败命令不要无变化重试两次以上。
- 遇到阻塞时报告证据与原因，不要用猜测替代验证。
- 破坏性操作、越界操作、提交/推送等动作先说明并等待确认。

### 3.4 Python 后端运行约定

- 后端一律使用 uv 管理：Python 固定 3.12，依赖由 `backend/uv.lock` 锁定。
- 安装或同步依赖用 `uv sync`，新增依赖用 `uv add`，运行 Python 或 uvicorn 一律加 `uv run`；不使用系统 `python3` 或 `pip`。
- 后端服务由用户手动启动，助手不保留后台服务进程。
- 详细命令与经验见 `.project-flow/10-knowledge/practices/uv-python-workflow.md`。

### 3.5 术语与知识

- 对话中出现的技术原理、术语、框架、模式，必须给出中英文对应名称。
- 术语对照写入 `.project-flow/10-knowledge/glossary.md`，概念与设计思想写入 `concepts/`，技术/框架/工具写入 `technologies/`，模式写入 `patterns/`，实践经验写入 `practices/`，参考资料写入 `references/`。
- 新增条目同步登记到 `.project-flow/10-knowledge/kn-index.md`。

## 4. 收工前每任务必做

每个独立任务在回复用户前必须完成以下检查与写入；没有变化的项目标注「无更新」或「无」，不要虚构内容。

> 硬性规则：每一次用户提问或指令都构成一个独立任务，必须在给用户最终答复之前把该任务归档为 `.project-flow/08-sessions/` 下的一个文件；未完成写入不得进入下一个任务，也不得声称本任务完成。纯概念问答、解释说明、排查过程、无代码改动、无 change 变动、错误纠正同样必须记录，不得自行判断“不需要归档”。

> 恢复补录规则：上下文恢复或新会话开始时，先检查 `.project-flow/08-sessions/` 最近记录：若上一次会话存在工作痕迹但无对应归档文件（如 `current-state.md`/`changelog.md`/业务文件已更新而该日期目录无新增 `NNN-` 文件），必须先补录上一会话归档（标注「补录」），再开始本任务；不得以“上下文丢失”为由跳过补录。

> 技能收口规则：无论任务通过何种 skill/工具执行（如 OpenSpec apply/archive、hook 等），skill 流程结束后必须回到本文件 §4「收工前每任务必做」完成会话归档等收尾检查，再回复用户；skill 自带的完成总结不视为收工，不得跳过会话归档。

### 4.1 会话归档

- 写入顺序：先创建任务归档文件，再回复用户；不允许“结束后补写”或“下一次任务一起写”。
- 一次独立任务 = 一个 Markdown 文件，放在 `.project-flow/08-sessions/YY-MMDD/` 日期目录下（`YY-MMDD` 为任务发生日期）。若该日期目录不存在，必须先创建新日期目录再写入，不得沿用以往日期的目录归档当日任务。
- 文件结构（frontmatter、正文标题、固定小节）与填写方式以模板 `.project-flow/08-sessions/YY-MMDD-session.md` 为准，本文件不再重复描述。
- 模板中只有两类非正文内容：`{{...}}` 占位符（替换为实际内容）与 `<!-- ... -->` 注释（填写说明，归档时删除）。归档正文中不得残留任何 `{{...}}`、`<!-- ... -->` 或 `>` 引导性文字。
- 每次任务新建文件，不再使用「轮次」二级标题，不得向已有归档文件追加内容。
- 「改动文件」小节**只列本任务直接相关的业务文件**；**禁止**列入会话归档文件本身（当前任务 Markdown、`ss-index.md` 及会话模板），无论新增还是仅归档。本任务除归档外没有其他文件改动时，该小节写「无」。
- 新任务归档后在 `.project-flow/08-sessions/ss-index.md` 中更新当日目录的文件数；登记动作本身不写入「改动文件」。
- 序号必须连续：写入前先读取当日目录中最后一个 `NNN-`，新文件序号固定为 `N+1`；当日没有归档文件（新日期目录或目录为空）时序号从 `001` 起。
- 六个固定小节不得省略；无内容写「无」。
- 「时间 / 模型 / 耗时」必须填写；若为补录，写明「补录」或估算值，不得留空。
- 最终回复前自检：本任务归档文件是否已创建、序号是否连续、六小节是否齐全、「改动文件」是否未包含任何会话归档文件；未通过自检不得回复。

### 4.2 项目状态与过程记录

- 当前阶段、进行中事项、阻塞项、最近完成 → `.project-flow/04-development/current-state.md`
- 下一步任务 → `.project-flow/04-development/next-tasks.md`
- 重要变更索引 → `.project-flow/04-development/changelog.md`
- 按实际类型补充 `feature/`、`fix/`、`refactor/`、`test/` 下的记录。

### 4.3 按变化更新

- 目标、范围、需求、路线图或里程碑变化 → `01-planning/`
- 架构、技术栈、目录结构、数据模型或接口变化 → `03-architecture/`
- 产生新的技术决策 → `05-decisions/ADR/`，按编号递增
- 测试策略、测试矩阵、质量门禁或已知问题变化 → `06-quality/`
- 文档结构或文档计划变化 → `07-documentation/`
- 对外发布的用户使用文档变化 → `11-docs/`
- 自动生成报告 → `09-reports/`
- 术语、概念、技术、模式、实践或参考变化 → `10-knowledge/`

### 4.4 OpenSpec 后处理

- 完成 change 后，更新 `.project-flow/04-development/current-state.md` 与 `changelog.md`。
- 归档 change 后，更新 `.project-flow/01-planning/milestones.md` 中对应阶段状态与完成日期。
- 归档 change 后，必须同步更新 `.project-flow/01-planning/roadmap.md` 阶段总览中对应行的状态（含归档标记与日期），与 `milestones.md` 保持一致；这是归档完成的强制检查项，不得遗漏。
- 归档 change 后，必须在 `.project-flow/04-development/` 下建立一个与归档前 change 目录**同名**的软链接（不含日期前缀），指向 `openspec/changes/archive/<归档目录>/`；链接名称保持 change 原名（如 `m00-01-model-convergence`），链接目标使用相对路径，便于从开发过程目录按原名访问归档产物。

### 4.5 经验沉淀

- 遇到排查超过两轮、重复出现，或用户明确纠正且属于非直观、跨任务可复用的问题，写入 `.project-flow/agent_lessons/YY-MMDD-疑难经验名称.md`（按模板新建，日期取首次遇到日期）。
- 同步更新 `.project-flow/agent_lessons/ls-index.md`；优先更新已有条目，不要为同一问题重复开新条目。
- 在会话记录中引用经验编号即可，避免复制整段解法。

## 5. 禁止写回 config.yaml 的内容

不要把以下内容写回 `openspec/config.yaml`：

- 双层管理说明
- 全局性任务归属
- 会话归档细则
- 知识库细则
- 对 `.project-flow/` 各目录的维护要求

`openspec/config.yaml` 只保留 OpenSpec 自身的规则，尤其是 `【Change 目录命名】`。

## 6. 相关模板

- `.project-flow/.templates/AGENTS.md` — 本文件模板
- `.project-flow/.templates/agent_lessons/_template.md` — 单条疑难经验模板
- `.project-flow/.templates/agent_lessons/ls-index.md` — 经验索引模板
- `.project-flow/08-sessions/YY-MMDD-session.md` — 会话归档模板
- `.project-flow/.templates/directory.md` — `.project-flow/` 目录结构唯一来源