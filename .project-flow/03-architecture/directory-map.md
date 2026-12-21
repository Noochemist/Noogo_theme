# 代码目录结构

> 更新于：2026-12-21

```text
<project-root>/            # Noogo_theme（开发仓库）
  HugoMedia/               # 主题本体（git subtree 发布源，独立同名仓库）
    archetypes/            # 内容模板
    assets/                # css / icons / images / js
    exampleSite/           # 示例站点
    i18n/                  # 多语言文案
    layouts/               # Hugo 模板
    static/                # 静态资源
    hugo.toml              # 主题配置
    package.json           # 构建脚本（npm run build）
    pagefind.yml           # 搜索索引配置
    README.md              # 用户文档
    LICENCE.md             # MIT 许可证
  openspec/                # OpenSpec 变更管理（changes/ + specs/）
  .project-flow/           # 项目管理（planning / design / architecture / …）
  AGENTS.md                # 协作约定
  LICENCE.md               # 开发仓库许可证
  README.md                # 开发仓库说明
```

## 目录职责

- `HugoMedia/`：主题本体，是唯一通过 `git subtree push` 推送到独立同名仓库（HugoMedia）的目录。开发在此进行，发布时向独立仓库推送；面向用户仅暴露该目录内容。
- `openspec/`：OpenSpec 变更管理，记录变更提案（`changes/`）与已定规范（`specs/`），不随主题发布。
- `.project-flow/`：项目管理文档，含规划（`01-planning`）、设计（`02-design`）、架构（`03-architecture`）、开发（`04-development`）、决策（`05-decisions`）、质量（`06-quality`）、文档（`07-documentation`）、会话（`08-sessions`）、知识（`10-knowledge`）、经验（`agent_lessons`）。
- `HugoMedia/assets/`：主题前端资源（`css` / `icons` / `images` / `js`），随主题一起发布。
- `HugoMedia/exampleSite/`：示例站点，用于本地预览与验证主题接线，随主题一起发布。
- `HugoMedia/node_modules/`、`public/`、`resources/`：本地构建产物与依赖，由 `.gitignore` 排除，不随 subtree 发布。

## 发布边界

- **发布源**：仅 `HugoMedia/` 目录进入独立仓库。
- **保留在开发仓库**：`openspec/`、`.project-flow/`、根目录 `README.md`、`AGENTS.md` 等项目管理资产不进入主题仓库。
- **独立仓库内容自足**：`HugoMedia/` 内已含 `README.md` 与 `LICENCE.md`，面向用户可直接安装，无需依赖开发仓库。