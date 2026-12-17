# 26-1130-header动态块进swup容器

> 存放位置：`.project-flow/agent_lessons/`；每条经验一个独立文件，命名为 `YY-MMDD-疑难经验名称.md`；日期取「首次遇到」日期，并登记到 `ls-index.md`。

- **标签**：#swup #i18n #lang-switch #header
- **首次遇到**：2026-11-30
- **最后验证**：2026-12-16
- **状态**：已验证

## 症状

文章**直接打开 URL**（整页加载）时，语言切换互跳对应文章正常；从首页/文章列表**点卡片（swup SPA 进入）**后再切语言，多数跳各语言首页、偶发跳「上一次整页加载页面」的对应文章（实例：ja 岳阳楼页切中文落在福尔摩斯中文页）。

```text
首页 SPA 进文章 → 语言切换块渲染的是「首页链接」→ 点语言进各语言首页
```

## 触发条件 / 适用场景

- header 常驻、但语言切换块由服务端**按当前页渲染**（`lang-target` / `$target.RelPermalink`）
- swup 容器只有 `#main-content`；header 内的动态块不随换页刷新
- 不适用于直接整页打开 URL（服务端按正确页渲染）

## 错误尝试

- 假设语言切换块由服务端按「当前 SPA 页」渲染、header 残留无关紧要
- 用手机 UA / 不同 Host / Accept-Language 组合排查服务端（服务端无任何改写，矛头收敛到客户端 DOM）
- 用 JS 事后改写 header 内链接（规则沉淀：勿依赖 JS 事后改写）

## 根因

`.lang-switch` 块位于 header、`#main-content` **容器外**；swup 单容器换页只换正文，header 中语言切换块**原样残留**为「上一整页加载页」的链接——首页进文章后残留的就是首页链接，点语言即进各语言首页。

## 解决方案

1. swup `containers` 扩为 `['#main-content', '[data-lang-switch]']`——切换块随每次换页用**新页服务端链接**整体替换。
2. 语言切换点击仍带 `data-no-swup` / `ignore` 走整页导航（语言态涉及 `<html lang>`/Hugo i18n，必须整页）。
3. i18n/topbar 等动态模块本就监听 `theme:content-replaced` 重挂新块事件，无需改动。

## 验证方法

- Hugo watch 实时编译产物确认 `containers` 已含 `[data-lang-switch]`
- 按「首页 → 卡片 → 切语言」路径复测，互跳对应文章正常

## 复用建议

- **header 常驻 ⇒ 凡由页面上下文（`.RelPermalink`/active 态）生成的 header 区块必须进 swup 容器随换页刷新，勿依赖 JS 事后改写**

## 关联

- 关联会话：`26-1216/002-双管理机制接管实施.md`
- 源码：`HugoMedia/assets/js/spa/swup-loader.js`、`_partials/features/lang-switch.html`、`_partials/pages/lang-target.html`