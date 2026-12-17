# 项目概览

> 更新于：2026-12-16

## 项目目标

构建一个基于 Hugo 的博客主题 HugoMedia，通过 **5 种可切换社交风格**（小红书/知乎/公众号/Medium/Quora）+ **swup v4 SPA 无刷新切换**，为静态站点提供接近原生社交应用的内容消费体验；内置搜索、无限滚动、评论区、公式图表、多语言等完整交互能力。

## 范围

### 包含

- 5 种社交风格主题，基于 CSS Custom Properties 实现了一套变量、多套风格取值
- swup v4 SPA 无刷新导航（preload/scroll 插件），统一 `theme:content-replaced` 重挂契约
- Pagefind 全文搜索（含跨页关键词高亮与 `?kw=` 参数同步）
- 双向无限滚动（上拉加载旧文 + 下拉加载新文，服务端分页 + 客户端渐进增强）
- 评论区（disqus/utterances/giscus/twikoo/waline 多方案）
- 公式（KaTeX）与图表（Mermaid）按需加载
- 多语言（i18n + `<html lang>` 整页切换）
- 暗色模式、分享、目录、代码复制、阅读模式等工具

### 不包含

- 后端服务与账号系统（纯静态站点）
- 非 xhs 风格的完整模板接线（见 roadmap M01）；当前物理模板仅 xhs 一套，其余风格切换回退 xhs

## 目标用户

使用静态博客、追求社交平台浏览体验的内容创作者与技术写作者。

## 关键约束

- SPA 契约：「一类脚本一个家、一个实例一次复活、一个事件一处重挂、一个容器一赔到底」（见 `swup.knowhow.md` 与 agent_lessons）
- 风格切换只换 CSS 变量集合，不动物理模板
- 测试体系总体方案未定，`tests.bak/`、`docs.bak/` 维持备份、暂不采纳

## 相关文档

- `requirements.md` — 功能需求
- `roadmap.md` — 路线图
- `milestones.md` — 阶段里程碑
- `.prompt/scheming/research.implement.md` — 实施进度事实来源（原 `research.md` 已废弃，不再参考）
- `.prompt/hugo_coding_conventions.md` — 编码规范
- `.prompt/swup.knowhow.md` — swup 疑难速查（已同步沉淀至 `agent_lessons/`）