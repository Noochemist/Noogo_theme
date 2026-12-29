# 阶段里程碑

> 更新于：2026-12-28

> 全局里程碑的权威记录。每个里程碑对应 OpenSpec 的一个或多个 change。

## M00 — 基础设施与多风格 CSS 预置

- **目标**：完成该做的基础功能（Phase 0–3）与 5 风格 CSS 变量预置
- **对应 change**：`m00-hugomedia-baseline`；补充小功能迭代 `m00-01-article-pdf-download`（文章页分享卡片下载 PDF）、`m00-02-pagefind-cli-config`（PageFind 站点目录命令行注入）、`m00-03-swup-containers-i18n`（swup 容器随 i18n 开关动态收敛）、`m00-04-article-pin-require-frontmatter`（文章置顶 `pin` 与强制 front matter `requireFrontMatter`）、`m00-05-no-cover-card-cycling-colors`（无封面卡片 5 色循环背景）、`m00-06-markdown-mindmap`（Markdown 思维导图 / Markmap）
- **状态**：已归档 🗄️ 2026-12-16（功能层完成，风格接线仅 xhs）；补充迭代 `m00-01-` 已归档 🗄️ 2026-12-17、`m00-02-` 已归档 🗄️ 2026-12-20、`m00-03-` 已归档 🗄️ 2026-12-20、`m00-04-` 已归档 🗄️ 2026-12-25、`m00-05-` 已归档 🗄️ 2026-12-28、`m00-06-` 已归档 🗄️ 2026-12-29
- **验收**：swup SPA / 多语言 / 搜索 / 无限滚动 / 评论 / 公式图表全部可用；xhs 风格完整接线
- **完成日期**：2026-12-06

## M01 — 非 xhs 风格模板接线

- **目标**：zhihu / medium / wechat / quora 四风格完成模板接线
- **对应 change**：`m01-style-template-wiring`
- **状态**：规划中
- **验收**：四风格切换不再回退 xhs，各风格布局差异正确处理
- **完成日期**：待定

## M02 — 多风格切换验证与收尾

- **目标**：多风格切换、响应式断点、Lighthouse、无障碍全量验证
- **对应 change**：`m02-style-verification`
- **状态**：待验证
- **验收**：全量验证通过，问题修复后进入发布
- **完成日期**：待定

## M03 — 测试体系与文档正式化

- **目标**：确定测试总体方案，启用已验证的测试内容
- **对应 change**：`m03-testing-and-docs`
- **状态**：规划中（暂缓，方案未定）
- **验收**：`tests.bak/`、`docs.bak/` 内容正式化启用，用户文档补充
- **完成日期**：待定