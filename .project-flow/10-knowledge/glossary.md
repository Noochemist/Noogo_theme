<!--
示例（仅用于说明填写方式，填写后删除本注释块）：

# 术语对照（Glossary）

> 更新于：2026-12-16

| 中文 | English | 定义 | 来源会话 |
|---|---|---|---|
| 用户 | User | 使用系统的人或账号 | 26-1212-明确需求 |
-->

# 术语对照（Glossary）

> 更新于：2026-12-19

| 中文 | English | 定义 | 来源会话 |
|---|---|---|---|
| 合成层钉化 | Compositing Layer Pinning | 以非身份变换（translate3d / translateZ）+ `will-change` + `backface-visibility:hidden` 强制元素保持独立合成层，避免被浏览器折叠回文档流逐帧重绘 | 26-1219-修复窄屏抽屉打开背景滑动卡顿 |
| 身份变换 | Identity Transform | 既无位移也无缩放的变换（如 `translateX(0)`）；与 `opacity:1` 同属「可被优化折叠」状态，元素因此不保持独立合成层 | 26-1219-修复窄屏抽屉打开背景滑动卡顿 |
| 固定层降级 | Fixed Element Demotion | iOS Safari 触摸滚动时将可见 `position:fixed` 元素临时降级为 absolute，以低频采样同步位置；滚动越快跳帧/冻结越明显 | 26-1219-修复窄屏抽屉打开背景滑动卡顿 |
| 滚动链 | Scroll Chaining | 手势/滚轮从一个可滚动容器到达边界后继续驱动其祖先可滚动容器滚动的行为链；`overscroll-behavior` 控制边界处的去向 | 26-1219-修复窄屏抽屉打开背景滑动卡顿 |
| 溢出滚动行为 | Overscroll Behavior | CSS `overscroll-behavior` 属性三值：`auto`（默认链式）/ `contain`（自守、不进犯祖先）/ `none`（禁滚出边界）；iOS 对 fixed+transform 容器内的 contain 支持不可靠 | 26-1219-修复窄屏抽屉打开背景滑动卡顿 |
| 根滚动容器 | Root Scroller | 文档滚动所在的根滚动容器（通常为 html）；当 html 的 overflow 非 visible 时，body 的 overflow 不再向视口传播 | 26-1219-修复窄屏抽屉打开背景滑动卡顿 |
| 非模态浮层 | Non-modal Overlay | 打开时不锁定背景滚动/交互的浮层（如本主题抽屉）；与模态层（打开时禁止背景交互）相对 | 26-1219-修复窄屏抽屉打开背景滑动卡顿 |
| 滚动容器 | Scroll Container | 自身 overflow 非 visible 且可产生滚动内容的元素；`html` 因 `overflow-x:hidden` 也会成为 scroll container | 26-1219-修复窄屏抽屉打开背景滑动卡顿 |