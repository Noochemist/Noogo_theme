# 项目路线图

> 更新于：2026-12-28

> 全局性的阶段规划写在这里。M 编号仅为规划标记，不是 OpenSpec 概念；
> 对应 change 目录名须以两位数字前缀开头（如 `m00-`）。
> 进度事实来源：`.prompt/scheming/research.implement.md`（原 `research.md` 已废弃）。

## 阶段总览

| 编号 | 主题 | 状态 | 对应 change |
|---|---|---|---|
| M00 | 基础设施与多风格 CSS 预置 | 已归档 🗄️ 2026-12-16（补充迭代已归档 🗄️ 2026-12-17、🗄️ 2026-12-18、🗄️ 2026-12-20、🗄️ 2026-12-25、🗄️ 2026-12-28） | `m00-hugomedia-baseline`、`m00-01-article-pdf-download`、`m00-02-pagefind-cli-config`、`m00-03-swup-containers-i18n`、`m00-04-article-pin-require-frontmatter`、`m00-05-no-cover-card-cycling-colors` |
| M01 | 非 xhs 风格模板接线 | 规划中 | `m01-style-template-wiring` |
| M02 | 多风格切换验证与收尾 | 待验证 | `m02-style-verification` |
| M03 | 测试体系与文档正式化 | 规划中 | `m03-testing-and-docs` |

## 阶段说明

### M00 基础设施与多风格 CSS 预置

完成阶段性事实（r1–r4）：
- 基础设施（Hugo 模板、Pipes、结构）构建完成。
- Phase 0–3 全部完成：swup SPA、多语言、搜索、无限滚动、评论区、公式图表、暗色模式等核心功能（30+ 轮迭代）。
- 5 种风格 CSS 变量与配置已预置，但仅 xhs 风格完整接线，其余 5 种切换回退 xhs。

### M01 非 xhs 风格模板接线

按 xhs 风格已实证的接线范式，将 zhihu/medium/wechat/quora 风格逐个完成模板接线（含风格特有布局差异处理）。

### M02 多风格切换验证与收尾

多风格切换、响应式断点、Lighthouse、无障碍等全量验证；修复验证期问题后进入发布。

### M03 测试体系与文档正式化

确定测试总体方案，将 `tests.bak/`、`docs.bak/` 中已验证的内容正式化并启用；补充用户文档。