# HugoMedia（Noogo_theme）— 项目管理入口

> 本目录是项目级的规划、架构、决策、质量与知识管理区，与 `openspec/`（变更规格）分工协作。
> 创建于 2026-12-16。

## 目录导览

| 目录 | 用途 |
|---|---|
| `agent_lessons/` | 疑难经验库（一条经验一个文件，日期 + 经验名称命名） |
| `01-planning/` | 项目目标、范围、需求、路线图、里程碑 |
| `02-design/` | UI/UX 设计工程区（设计总入口、产品需求、信息架构、用户流程、线框、交互、设计系统、动效、响应式、UX 验证、素材、交付与评审） |
| `03-architecture/` | 系统架构、技术栈、目录结构、数据模型、接口 |
| `04-development/` | 当前状态、下一步任务、开发记录、变更索引 |
| `05-decisions/` | 技术决策记录（ADR） |
| `06-quality/` | 测试策略、测试矩阵、质量门禁、已知问题 |
| `07-documentation/` | 文档地图与文档计划 |
| `08-sessions/` | AI 会话归档（一个窗口一个 Markdown） |
| `09-reports/` | 自动生成的测试/覆盖率/评审报告 |
| `10-knowledge/` | 独立知识库（术语、概念、技术、模式、实践、参考） |
| `11-docs/` | 对外发布的用户使用文档 |

## 与 OpenSpec 的分工

- **本项目目录（`.project-flow/`）**：记录项目全局、跨 change 的规划与知识。
- **`openspec/`**：记录每个 change 的规格与实施（`proposal/specs/design/tasks`）。

项目级 Agent 必做任务见项目根目录 `AGENTS.md`；疑难经验见 `.project-flow/agent_lessons/ls-index.md`。
项目进展的事实来源：`.prompt/scheming/research.implement.md`（原 `research.md` 已被其取代，不再参考）。

## 本地启动方式

### Hugo 主题站点（HugoMedia/）

- 开发预览：在 `HugoMedia/exampleSite` 目录执行 `npm run dev`（等价 `hugo server --disableFastRender`）
- 构建发布：在 `HugoMedia/exampleSite` 目录执行 `npm run build`（等价 `hugo --minify` + `npx pagefind` 生成搜索索引）
- 前端依赖：`swup`（v4）+ `@swup/preload-plugin` + `@swup/scroll-plugin`、`katex`、`mermaid`、`pagefind`（devDependency），由 `HugoMedia/exampleSite/package.json` 声明、安装于 `exampleSite/node_modules`；构建后产物经 Hugo Pipes 指纹化。

### 后端/工具运行约定（自 AGENTS.md §3.4 迁移保留）

> 当前 HugoMedia 为纯静态 Hugo 主题，无 Python 后端，以下为模板遗留的项目级约定，若后续引入后端服务再启用。

- 后端一律使用 uv 管理：Python 固定 3.12，依赖由 `backend/uv.lock` 锁定。
- 安装或同步依赖用 `uv sync`，新增依赖用 `uv add`，运行 Python 或 uvicorn 一律加 `uv run`；不使用系统 `python3` 或 `pip`。
- 后端服务由用户手动启动，助手不保留后台服务进程。
- 详细命令与经验见 `.project-flow/10-knowledge/practices/uv-python-workflow.md`。

## 维护约定

- 全局性里程碑写入 `01-planning/roadmap.md` 与 `01-planning/milestones.md`。
- 每次对话按会话窗口记入 `08-sessions/`，模板见 `.project-flow/.templates/08-sessions/YY-MMDD-session.md`。
- 对话中产生的技术原理与术语写入 `10-knowledge/` 对应目录，给出中英文名称。

## Agent 执行项目规则

> 自 `.trae-disable/rules/project_rules.md` 迁移本节（迁移第 1–4、6 节；第 5 节「编码前必读文档」、第 7 节「文档同步」不在此范围）。

### 1. 提示音与超时（必须遵守）

**危险命令**（`rm`/`kill`/`chmod`/`del`/`erase`/`rd`/`Remove-Item`）执行流程：
1. 先播放 `say 'hello'`（独立一行，不与其他命令拼接），再向用户征询批准（`requires_approval = true`）。
2. `say` 命令执行超 5 秒未退出（如无音频设备挂起）即终止跳过，并如实在结论中说明，不得阻塞后续流程。

**任务完成提示音**：每次交付结论前播放 `say 'good'`（blocking、无需批准）；用户另行指定完成提示音时以用户为准。

### 2. 任务分级与超时（必须遵守）

- 启动任务先声明等级及依据：A=2min、B=5min、C=10min、D=30min、E=60min。
- 上限 1 小时；超限先拆分为独立小任务逐个交付。
- 执行约 20 分钟主动询问用户是否继续。
- 命令行/下载任务超 5 分钟即换方案；换方案后再超 5 分钟，询问用户是否终止。
- 文件编辑挂起等待超 3 分钟即中止当前编辑动作，改为拆小步执行或先询问用户，不得长时间停滞、无进展。
- 实际难度超出预估即时报告并重新分级。

### 3. 工作方式（必须遵守）

- 不实测运行效果（不用无头浏览器等），通过代码分析定位与解决问题。
- 分析优先、少跑命令，能不做就不做。
- 敢于质疑用户：用户可能犯错，发现错误先解释原因再引导修正，不将错就错。
- 新功能属典型模块时先搜开源方案供用户选择，不重复造轮子。
- 已解决或已调研的问题（含“再来一次”类指令）直接复用结论，不重复搜索；除非结论被否定或情况已实质变化。
- 非用户点名不加载任何已安装 Skill。
- 当用户描述的任何功能、组件、程序范式等存在专用术语时，告知用户相关技术名称及其中英文术语，并作简短解释（一句话级别即可），帮助用户建立术语与实现的对应关系；并在任务的最后使用准确术语复述用户需求，中英双语。

### 4. 读文件（必须遵守）

- 会话中已读过且未被实质修改的文件不重复读；不读编辑器中当前打开的文件（除非用户明确指定）。
- 本节约束一切读文件动作，并优先于下文「编码前必读文档」。

### 6. 主题构建与环境

exampleSite 经符号链接使用主题源码，`hugo.toml` 已指定 `theme = 'HugoMedia'`；在 exampleSite 下构建或 `hugo server` 无需 `-t`/`--theme` 参数。