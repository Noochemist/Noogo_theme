# 技术栈及选型理由

> 更新于：2026-12-21

| 层次 | 选型 | 理由 | 替代方案 |
|---|---|---|---|
| 站点生成 | Hugo（Extended） | 构建快、模板简洁、原生多语言与资源管线 | Jekyll / Eleventy |
| 样式 | CSS Custom Properties | 一套变量多套取值，天然支撑多风格切换 | SCSS / Tailwind |
| SPA 导航 | swup v4 | 无刷新容器替换，插件生态（preload / scroll） | barba.js / Turbo |
| 搜索 | Pagefind | 离线索引、多语言分词、无需后端 | Lunr / Algolia |
| 公式 | KaTeX | 渲染快、离线按需加载 | MathJax |
| 图表 | Mermaid | 文本驱动、离线按需加载 | Chart.js |
| 脚本 | 原生 JS + Hugo `js.Build` | 无框架依赖，构建期注入参数 | TypeScript / Alpine.js |
| 包管理 | npm + Node.js | pagefind CLI 与构建脚本依赖 | pnpm / yarn |
| 发布 | Git subtree | 单仓开发、目录级独立发布 | submodule / 独立仓库 |

## 环境约束

- 纯静态站点：无后端服务与账号系统，构建产物可直接托管于 GitHub Pages / Gitee Pages / 静态 CDN。
- 交互脚本以原生 JS 为主、按需加载，避免常驻高内存运行时。
- 构建依赖 Node.js（pagefind CLI）；Hugo 需 Extended 版本以支持 Sass 管线。
- 发布采用 Git subtree：开发仓库内 `HugoMedia/` 为唯一发布源，向 GitHub / Gitee / GitCode 三平台同名仓库推送。