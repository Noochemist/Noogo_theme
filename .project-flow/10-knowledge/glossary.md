<!--
示例（仅用于说明填写方式，填写后删除本注释块）：

# 术语对照（Glossary）

> 更新于：2026-12-16

| 中文 | English | 定义 | 来源会话 |
|---|---|---|---|
| 用户 | User | 使用系统的人或账号 | 26-1212-明确需求 |
-->

# 术语对照（Glossary）

> 更新于：2026-12-26

| 中文 | English | 定义 | 来源会话 |
|---|---|---|---|
| data-no-swup | data-no-swup | swup v4 内建忽略标记：默认 `ignoreVisit` 命中 `el.closest('[data-no-swup]')` 即跳过 SPA 接管，交由浏览器/页面自身处理 | 26-1219-无限滚动分页修复与开关排版验证 |
| 身份变换 | Identity Transform | 既无位移也无缩放的变换（如 `translateX(0)`）；与 `opacity:1` 同属「可被优化折叠」状态，元素因此不保持独立合成层 | 26-1219-修复窄屏抽屉打开背景滑动卡顿 |
| 滚动链 | Scroll Chaining | 手势/滚轮从一个可滚动容器到达边界后继续驱动其祖先可滚动容器滚动的行为链；`overscroll-behavior` 控制边界处的去向 | 26-1219-修复窄屏抽屉打开背景滑动卡顿 |
| 溢出滚动行为 | Overscroll Behavior | CSS `overscroll-behavior` 属性三值：`auto`（默认链式）/ `contain`（自守、不进犯祖先）/ `none`（禁滚出边界）；iOS 对 fixed+transform 容器内的 contain 支持不可靠 | 26-1219-修复窄屏抽屉打开背景滑动卡顿 |
| 根滚动容器 | Root Scroller | 文档滚动所在的根滚动容器（通常为 html）；当 html 的 overflow 非 visible 时，body 的 overflow 不再向视口传播 | 26-1219-修复窄屏抽屉打开背景滑动卡顿 |
| 非模态浮层 | Non-modal Overlay | 打开时不锁定背景滚动/交互的浮层（如本主题抽屉）；与模态层（打开时禁止背景交互）相对 | 26-1219-修复窄屏抽屉打开背景滑动卡顿 |
| 滚动容器 | Scroll Container | 自身 overflow 非 visible 且可产生滚动内容的元素；`html` 因 `overflow-x:hidden` 也会成为 scroll container | 26-1219-修复窄屏抽屉打开背景滑动卡顿 |
| 徽标（徽章） | Badge | 附着在卡片、按钮等界面元素上的小型状态标识；由带背景色与圆角的容器包裹图标或文字构成，彩色圆形/胶囊底是容器的背景而非独立元素 | 26-1225-propose-apply-archive-m00-04-article-pin-require-frontmatter |