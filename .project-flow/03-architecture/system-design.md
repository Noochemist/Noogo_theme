# 系统总体架构

> 更新于：2026-12-21

## 架构概览

本项目采用「单开发仓库 + 多发布仓库」的组织形式，以 **Git subtree** 将主题目录发布为独立的同名仓库，面向用户开源。

### 仓库组织

```text
Noogo_theme（开发仓库 / dev repo）
├── HugoMedia/              ← 主题本体（subtree 发布源，唯一发布目录）
│   ├── archetypes/         内容模板
│   ├── assets/             css / icons / images / js
│   ├── exampleSite/        示例站点
│   ├── i18n/               多语言文案
│   ├── layouts/            Hugo 模板
│   ├── static/             静态资源
│   ├── hugo.toml           主题配置
│   ├── package.json        构建脚本
│   ├── pagefind.yml        搜索索引配置
│   ├── README.md           用户文档
│   └── LICENCE.md          MIT 许可证
├── openspec/               OpenSpec 变更管理（changes/ + specs/）
├── .project-flow/          项目管理（planning / design / architecture / …）
├── AGENTS.md               协作约定
├── LICENCE.md              开发仓库许可证（同 MIT）
└── README.md               开发仓库说明

             │  git subtree push
             ▼
HugoMedia（面向用户的独立同名主题仓库）
  GitHub / Gitee / GitCode 三平台同建
  安装地址（HTTPS）：https://github.com/Noochemist/HugoMedia.git
```

开发在 `Noogo_theme` 内进行，每轮开发完成后通过 `git subtree push` 把 `HugoMedia/` 目录推送到独立仓库；面向用户只暴露精简的主题内容，项目管理、OpenSpec、架构等资产保留在开发仓库。

### 主题内部架构

纯静态 Hugo 主题：模板（`layouts/`）在构建期将内容（`content/`）渲染为 HTML；交互能力由 `assets/js` 原生 JS + swup v4 SPA 在运行时增强。

```text
构建期（build-time）
  content/*.md ──► layouts/*.html ──► public/*.html
                        │
        ┌───────────────┴────────────────┐
        │ assets/css（CSS 变量，多风格取值）│
        │ assets/js（原生 JS，js.Build 构建）│
        └────────────────────────────────┘

运行时（runtime）
  swup v4 SPA   ──► 容器替换 / 无刷新导航
  Pagefind      ──► 站内搜索（离线索引 + 命中高亮）
  KaTeX/Mermaid ──► 公式 / 图表按需加载
```

## 核心组件

| 组件 | 职责 |
|---|---|
| Hugo 模板（layouts/） | 页面结构与风格渲染；风格切换仅换 CSS 变量集合，不动物理模板 |
| 原生 JS（assets/js/） | SPA 导航、搜索、无限滚动、暗色、评论、公式图表等交互 |
| swup v4 | 无刷新 SPA 导航与容器替换（preload / scroll 插件） |
| Pagefind | 离线全文搜索索引与命中高亮，无需外部服务 |
| CSS Custom Properties | 一套变量、多套取值，支撑 xhs / zhihu / wechat / medium / quora 五种风格 |
| exampleSite | 示例站点，验证主题接线与演示 |

## 设计原则

- 纯静态优先：不依赖后端服务与账号系统，构建产物可直接静态托管。
- 双仓库解耦：开发仓库承载全部项目管理资产；`HugoMedia/` 以 subtree 独立发布，面向用户保持精简。
- SPA 契约：「一类脚本一个家、一个实例一次复活、一个事件一处重挂、一个容器一赔到底」（见 `.prompt/swup.knowhow.md` 与 `agent_lessons/`）。
- 渐进增强：核心内容服务端渲染，交互（无限滚动、搜索）在客户端增强，无 JS 时回退静态分页。
- 风格与模板解耦：风格切换只换 CSS 变量，不动物理模板。

## 相关文档

- `tech-stack.md`
- `directory-map.md`
- `data-model.md`
- `interfaces.md`
- `diagrams/`