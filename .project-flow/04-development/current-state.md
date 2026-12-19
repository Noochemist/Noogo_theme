# 当前项目状态

> 更新于：2026-12-18

## 概览

| 项目 | 状态 |
|---|---|
| 当前阶段 | M00 已归档，M01 规划中 |
| 活跃 OpenSpec changes | 无 |
| 后端 | 纯静态站点，无后端 |
| 前端 | Phase 0–3 功能完成，xhs 风格完整接线；其余 5 风格仅 CSS 预置，回退 xhs |

## 进行中

- 待启动：Phase 4 剩余 4 风格模板接线（M01）

## 阻塞项

- 测试总体方案未定（`tests.bak/`、`docs.bak/` 维持备份，暂不采纳）

## 最近完成

- Phase 0–3 全部功能迭代（30+ 轮，2026-11-18 ~ 2026-12-06，详见 `research.implement.md`）
- m00-02 change 归档：PageFind 站点输出目录改为 CLI `--site` 注入（移除 pagefind.yml `site` 键、构建脚本显式传参、README 更新三方接入指引，apply 5/5 并通过构建/第三方模拟验证）
- 修复打印 PDF 缺陷：隐藏分页后逐页重复绘制的「跳到主要内容」跳转链接（`print.css` @media print 隐藏列表补入 `.skip-link`）
- m00-01 补充小功能 change 归档：分享卡片「更多」按钮改「下载」并用浏览器原生打印生成文字型 PDF（`m00-01-article-pdf-download`，share-card 能力规格并入主规格 `openspec/specs/share-card/`）
- `.project-flow/` + `openspec/` 双管理机制初始化（commit `3458ef3`）
- swup 疑难经验同步至 `agent_lessons/` 并登记索引（10 条）
- m00 基线 change 建立：`openspec/changes/m00-hugomedia-baseline/`（7 个能力规格，`openspec validate` 通过）