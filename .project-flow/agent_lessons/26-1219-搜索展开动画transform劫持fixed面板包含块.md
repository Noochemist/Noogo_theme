# 26-1219-搜索展开动画transform劫持fixed面板包含块

> 存放位置：`.project-flow/agent_lessons/`；每条经验一个独立文件，命名为 `YY-MMDD-疑难经验名称.md`；日期取「首次遇到」日期，并登记到 `ls-index.md`。

- **标签**：#search #dropdown #css #animation #transform #fixed #containing-block
- **首次遇到**：2026-12-19
- **最后验证**：2026-12-19
- **状态**：已验证

## 症状

窄屏（≤600px）搜索折叠为放大镜、结果面板为 `position: fixed` 时，重复「输入文字 → 收起 → 再展开」开下拉会出现闪现：先渲染一个比正常小的列表，随即跳变为正常大小列表，两份内容一致；宽屏无此问题。

```text
窄屏再次点开搜索 → 小列表闪现 → 变大列表（内容相同）
宽屏 / 展开动画无 transform → 无闪现
```

## 触发条件 / 适用场景

- 断点下把一个 `position: absolute` 下拉面板切为 `position: fixed`（如移动端全宽结果面板）
- 面板的某个祖先处于 `animation` 中，且 `@keyframes` 含 `transform`（哪怕只位移 2px）
- 祖先 transform 仅存在于动画期间（动画结束计算值回 `none`）

## 错误尝试

- 排查 JS 重复渲染（怀疑双列表同内容），实际 box 只渲染一次，内容本就是同一份
- 排查双搜索实例（DOM 里只有一个 `[data-search]`），排除多实例问题

## 根因

CSS 规范：`position: fixed` 的包含块是视口，**但祖先存在 non-none `transform`（或 filter、perspective、will-change 等）时，包含块被劫持为该祖先**。窄屏展开动画挂在 `.xhs-search` 上，`@keyframes` 含 `translateY(2px)→0`，动画的 0.4s 内该祖先有 transform，`fixed` 面板被按搜索框盒子定位（尺寸被约束 → 视觉"小列表"）；动画结束 transform 回 `none`，包含块恢复视口，面板瞬间跳回全宽定位（"正常列表"）→ 同一份内容两帧不同几何，即闪现。宽屏面板是 `absolute`（相对 `.search-ui` 定位）且没有该动画，故无问题。

## 解决方案

`@keyframes` 中删除全部 `transform`，只保留 `opacity` 渐显；并在 keyframes 注释里写明「禁止加 transform」防止回归。要保留位移也能选择：把动画放在不含 fixed 后代的子元素上，或改用不建立包含块的属性（如 `margin-top`，但会触发布局重排，权衡后放弃位移）。

## 验证方法

- 窄屏：输入文字 → 回到文章页 → 再点开搜索，下拉直接以视口全宽稳定出现，无小列表闪现
- 构建产物 `public/css/styles/xhs.css` 的 `@keyframes xhs-search-in` 已无 transform
- 宽屏回归正常

## 复用建议

- 给某个「下方含 `position: fixed` 后代」的容器做动画/过渡前，先问：这个动画是否引入了 transform / filter / perspective / will-change？有则 fixed 包含块被劫持
- 断点切换属性和动画叠加时要核对 fixed 后代的定位基准是否随状态变化
- "同一份内容、两种尺寸先后出现"的闪现，优先查固定定位元素的包含块是否被祖先动画属性劫持，别先怀疑渲染重复

## 关联

- 关联会话：`26-1219/001-修复窄屏搜索下拉闪现.md`
- 源码：`HugoMedia/assets/css/styles/xhs.css`（`@keyframes xhs-search-in`）、`HugoMedia/assets/css/features/search.css`（≤600px `position: fixed` 面板）