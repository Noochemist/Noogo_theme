# CSS 溢出滚动行为

- **中文**：CSS 溢出滚动行为
- **English**：CSS Overscroll Behavior

## 类型

技术 / 规范（CSS Overflow & Scrolling）

## 用途

控制滚动容器到达其滚动边界之后的去向：

- `auto`（默认）：把溢出滚动**链式**传给祖先可滚动容器（Scroll Chaining 开启）；
- `contain`：边界处**自守**，不外传祖先、保留本端回弹效果；
- `none`：禁止滚出边界，且本端禁用回弹。

另：`overflow-x: clip`（iOS 16+）与 `hidden` 同为纯裁剪，但**不会**把 html 提升为 scroll container（`hidden` 在规范上令 html 的 computed `overflow-y` 变 `auto`）。

## 在本项目中的角色

- 桌面左栏 `.xhs-sidenav` / `.toc-frame-scroll` 维持 `contain`：防止 wheel 滚动到栏边界时链到页面。
- 窄屏移动端抽屉滚动区同规则改 `auto`：iOS 上 fixed+transform 容器内的 `contain` 断点处理不可靠，会把抽屉邻域的滑动手势锁死；`auto` 让边界溢出自然落回背景（本为「非模态」半遮盖浏览的设计意图）。
- 移动端根容器 `overflow-x` 改用 `clip`（`@supports` 支持则优先、否则回退 `hidden`）：根滚动器保持纯净文档物理。

## 选型理由

- 桌面（wheel）与移动端（touch）的滚动链语义不同：桌面 `contain` 抗链、移动端 `auto` 通链，需按断点分开声明。
- iOS 对 `overscroll-behavior` 在「明确高度 + 内容真实溢出 + 无 transform 干扰」外的容器内不可靠；fixed+transform 抽屉属该场景，故移动端绕过。

## 关联

- 关联概念：`concepts/mobile-scroll-chain-stall-under-fixed-overlay.md`
- 关联经验：`agent_lessons/26-1219-抽屉打开仅锁body溢出移动端背景滑动卡顿.md`
- 来源会话：26-1219-修复窄屏抽屉打开背景滑动卡顿