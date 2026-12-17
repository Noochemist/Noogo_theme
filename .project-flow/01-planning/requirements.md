# 功能需求

> 更新于：2026-12-16

> 本项目是项目级需求清单（全局、跨 change）。单个 change 的需求仍写在 `openspec/changes/<name>/specs/`。

## 需求清单

### R-001 五种社交风格主题切换

- **状态**：已实现（CSS 层）/ 部分接线
- **描述**：小红书 / 知乎 / 公众号 / Medium / Quora 五套风格，通过 CSS Custom Properties + 配置切换
- **关联 change**：`m00-hugomedia-baseline`、`m01-style-template-wiring`
- **来源**：模型开发调研

### R-002 SPA 无刷新导航（swup v4）

- **状态**：已实现
- **描述**：页面无刷新切换，preload/scroll 插件，统一 `theme:content-replaced` 重挂信号
- **关联 change**：`m00-hugomedia-baseline`
- **来源**：模型开发

### R-003 全文搜索（Pagefind）

- **状态**：已实现
- **描述**：跨页搜索、`?kw=` 参数、正文关键词高亮
- **关联 change**：`m00-hugomedia-baseline`
- **来源**：模型开发

### R-004 双向无限滚动

- **状态**：已实现
- **描述**：上拉加载旧文、下拉加载新文，服务端分页 + 客户端渐进增强，`.isConnected` 存活断言
- **关联 change**：`m00-hugomedia-baseline`
- **来源**：模型开发

### R-005 多语言

- **状态**：已实现
- **描述**：i18n + `<html lang>` 整页切换，语言切换块随换页刷新
- **关联 change**：`m00-hugomedia-baseline`
- **来源**：模型开发

### R-006 评论区多方案

- **状态**：已实现
- **描述**：disqus / utterances / giscus / twikoo / waline，挂载点 + 运行时注入
- **关联 change**：`m00-hugomedia-baseline`
- **来源**：模型开发

### R-007 公式与图表按需加载

- **状态**：已实现
- **描述**：KaTeX 公式、Mermaid 图表，内容检测 + 动态注入 loader
- **关联 change**：`m00-hugomedia-baseline`
- **来源**：模型开发

### R-008 无障碍与响应式

- **状态**：待验证
- **描述**：响应式断点、Lighthouse、无障碍全量验证
- **关联 change**：`m02-style-verification`
- **来源**：roadmap M02

### R-009 测试体系正式化

- **状态**：暂缓
- **描述**：测试总体方案未定；`tests.bak/`、`docs.bak/` 维持备份，暂不采纳
- **关联 change**：`m03-testing-and-docs`
- **来源**：用户决策

## 需求状态说明

| 状态 | 含义 |
|---|---|
| 待规划 | 尚未进入任何 change |
| 已规划 | 已在某个 change 的 specs 中 |
| 已实现 | 对应 change 已归档 |
| 已取消 | 不再实施 |
| 暂缓 | 方案未定，暂不采纳，维持备份 |