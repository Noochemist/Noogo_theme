# Project Directory Structure

> 本文件是 `.project-flow/` 目录结构的唯一来源。
> `project_init.py` 解析本文件创建目录；同路径的模板（位于 `.templates/`）被复制为目标文件。
> 以 `/` 结尾为目录，其余为文件；`#` 之后为注释，解析时忽略。
> 记录型目录中的可复制模板统一命名为 `_template.md`，并在本文件中显式列出，脚本按同路径复制。

.project-flow/                          # 项目工程管理区
├── PM-README.md                   # 项目管理入口（先读我）
├── agent_lessons/                 # 疑难经验库（一条经验一个文件）
│   ├── ls-index.md                # 经验索引（编号 / 名称 / 标签）
│   └── _template.md               # 单条经验模板
├── 01-planning/                   # 项目规划
│   ├── overview.md                # 项目目标、范围、需求
│   ├── requirements.md            # 功能需求
│   ├── roadmap.md                 # 项目路线图
│   └── milestones.md              # 阶段性里程碑
├── 02-design/                     # UI/UX 设计工程区
│   ├── ds-index.md                # 设计文档总入口
│   ├── 00-overview/               # 设计总览
│   │   ├── design-goals.md
│   │   ├── design-principles.md
│   │   └── design-roadmap.md
│   ├── 01-product/                # 产品需求
│   │   ├── overview.md
│   │   ├── requirements.md
│   │   ├── user-roles.md
│   │   ├── user-scenarios.md
│   │   ├── core-features.md
│   │   └── scope.md
│   ├── 02-information-architecture/
│   │   ├── information-architecture.md
│   │   ├── sitemap.md
│   │   ├── page-inventory.md
│   │   ├── navigation.md
│   │   └── content-model.md
│   ├── 03-user-flows/             # 用户流程
│   │   ├── user-journey.md
│   │   ├── navigation-flow.md
│   │   ├── authentication-flow.md
│   │   ├── content-flow.md
│   │   └── error-flow.md
│   ├── 04-wireframes/             # 低保真页面布局
│   │   ├── desktop/
│   │   │   └── _template.md       # 单页设计说明模板
│   │   ├── tablet/
│   │   │   └── _template.md       # 单页设计说明模板
│   │   ├── mobile/
│   │   │   └── _template.md       # 单页设计说明模板
│   │   └── layout-notes.md
│   ├── 05-interactions/           # 交互设计
│   │   ├── interaction-overview.md
│   │   ├── components/
│   │   │   └── _template.md       # Interaction 说明模板
│   │   ├── state-machines/
│   │   │   └── _template.md       # 状态机模板
│   │   └── feedback-rules.md
│   ├── 06-design-system/          # 设计系统
│   │   ├── foundations/
│   │   │   └── _template.md       # 基础规范模板
│   │   ├── components/
│   │   │   └── _template.md       # 组件规范模板
│   │   ├── patterns/
│   │   │   └── _template.md       # 交互模式模板
│   │   ├── tokens/
│   │   │   └── _template.md       # Design Tokens 模板
│   │   └── templates/
│   │       └── _template.md       # 页面模板
│   ├── 07-motion/                 # 动效规范
│   │   ├── motion-principles.md
│   │   ├── timing-and-easing.md
│   │   ├── page-transitions.md
│   │   ├── component-animations.md
│   │   └── reduced-motion.md
│   ├── 08-responsive/             # 响应式规范
│   │   ├── breakpoints.md
│   │   ├── layout-rules.md
│   │   ├── mobile-adaptation.md
│   │   ├── tablet-adaptation.md
│   │   └── responsive-components.md
│   ├── 09-ux-validation/          # UX 测试
│   │   ├── accessibility-checklist.md
│   │   ├── usability-test-plan.md
│   │   ├── test-scenarios.md
│   │   ├── test-results.md
│   │   └── improvement-log.md
│   ├── 10-assets/                 # 设计素材
│   │   ├── icons/
│   │   ├── images/
│   │   ├── illustrations/
│   │   ├── fonts/
│   │   └── logos/
│   ├── 11-handoff/                # 开发交付
│   │   ├── design-specification.md
│   │   ├── component-mapping.md
│   │   ├── page-mapping.md
│   │   ├── interaction-contracts.md
│   │   └── acceptance-criteria.md
│   └── 12-reviews/                # 设计评审与修改记录
│       ├── review-log.md
│       └── change-log.md
├── 03-architecture/               # 架构设计
│   ├── system-design.md           # 系统总体架构
│   ├── tech-stack.md              # 技术栈及选型理由
│   ├── directory-map.md           # 代码目录结构说明
│   ├── data-model.md              # 数据模型
│   ├── interfaces.md              # 接口设计
│   └── diagrams/                  # 架构图、流程图
├── 04-development/                # 开发管理
│   ├── current-state.md           # 当前项目状态
│   ├── next-tasks.md              # 下一步任务
│   ├── changelog.md               # 重要变更索引
│   ├── feature/                   # 功能开发记录
│   │   └── _template.md           # 功能开发记录模板
│   ├── fix/                       # Bug 修复记录
│   │   └── _template.md           # Bug 修复记录模板
│   ├── refactor/                  # 重构记录
│   │   └── _template.md           # 重构记录模板
│   └── test/                      # 测试改进记录
│       └── _template.md           # 测试改进记录模板
├── 05-decisions/                  # 技术决策记录
│   └── ADR/                       # 架构决策记录目录
│       ├── 0001-tech-stack.md     # ADR-0001 技术栈选型
│       └── 0002-data-storage.md   # ADR-0002 数据存储方案
├── 06-quality/                    # 质量管理
│   ├── testing-strategy.md        # 测试策略
│   ├── test-matrix.md             # 功能与测试对应关系
│   ├── quality-gates.md           # 质量门禁
│   └── known-issues.md            # 已知问题
├── 07-documentation/              # 项目文档管理
│   ├── documentation-map.md       # 文档地图
│   └── documentation-plan.md      # 文档计划
├── 08-sessions/                   # AI 会话归档（按日期分目录，一次任务一文件）
│   ├── ss-index.md                # 会话归档索引
│   ├── YY-MMDD-session.md         # 会话归档模板（复制后改名为 NNN-任务名称.md）
│   └── YY-MMDD/                   # 日期目录（示例，实际按当天日期创建，任务文件按需生成）
├── 09-reports/                    # 自动生成的报告
│   ├── test-reports/              # 测试报告
│   ├── coverage/                  # 覆盖率报告
│   └── reviews/                   # 评审报告
├── 10-knowledge/                  # 独立知识库
│   ├── kn-index.md                # 知识库索引
│   ├── glossary.md                # 中英文术语
│   ├── concepts/                  # 技术概念、设计思想
│   │   └── _template.md           # 技术概念模板
│   ├── technologies/              # 技术、框架、工具
│   │   └── _template.md           # 技术/框架/工具模板
│   ├── patterns/                  # 设计模式、工程模式
│   │   └── _template.md           # 设计模式模板
│   ├── practices/                 # 开发实践和经验
│   │   └── _template.md           # 开发实践模板
│   └── references/                # 参考资料
│       └── _template.md           # 参考资料模板
└── 11-docs/                       # 对外发布的用户使用文档

## 会话文件命名约定

会话文件按日期放在 `08-sessions/YY-MMDD/` 下（年份两位，月日相连无横线）；
每次独立任务一个文件，命名 `NNN-任务名称.md`，`NNN` 为当日内三位递增序号，从 `001` 起，
例如 `26-1212/001-明确需求.md`。不再在同一文件中追加「轮次」。
`YY-MMDD-session.md` 是会话模板：文件名 stem 与 frontmatter 中的 `session_id` 一致；
复制模板到对应日期目录并改名后，同步修改 `session_id` 与标题，保持两者对齐。

## 根目录模板（手动复制）

以下模板位于 `.templates/` 根下，由用户手动复制到项目根目录，不由脚本写入 `.project-flow/`：

- `AGENTS.md` — Agent 每次任务的必做入口

根目录不再保留 `AGENT_LESSONS.md`；经验库入口即 `.project-flow/agent_lessons/ls-index.md`。
单条经验模板与索引模板位于 `.templates/agent_lessons/`，脚本会将其写入 `.project-flow/agent_lessons/`。

## 疑难经验文件命名约定

经验文件放在 `agent_lessons/` 下，命名 `YY-MMDD-疑难经验名称.md`：
`YY-MMDD` 为「首次遇到」日期（年份两位、月日相连无横线），名称为中文症状短语、不含空格，便于 Agent 直接从文件名定位并只读对应文件；
索引中的 `LESSON-NNNN` 仅用于交叉引用，不进文件名。
