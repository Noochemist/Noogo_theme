# CSS 合成层提示

- **中文**：CSS 合成层提示
- **English**：CSS Compositing Layer Hints（`will-change`）

## 类型

技术 / 规范（CSS 渲染合成）

## 用途

- `will-change`：告知浏览器元素接下来将发生哪些变化，按需将其提升为独立合成层。
- 配合**非身份变换**（`translate3d(0,0,0)` / `translateZ(0)`）与 `backface-visibility: hidden`，保证元素在整个滚动过程中由合成器钉住，不被折叠回文档流逐帧重绘。

## 在本项目中的角色

窄屏抽屉/遮罩打开态钉化合成层：抽屉 `translate3d(0,0,0)`、遮罩 `translateZ(0)`，均配 `will-change: transform` + `backface-visibility: hidden`，消除 iOS Safari 对 visible fixed 层的「临时降级为 absolute、低频采样同步」导致的上滑停顿。

## 选型理由

- `translateX(0)` / `opacity: 1` 属 Safari 可优化的「身份态」，会被折叠回普通绘制层——此时 fixed 元素须随滚动逐帧重绘，滚动链随之间歇中止。
- `translate3d(0,0,0)` 保持非身份变换 + `will-change` 强制独立合成层；与关态 `translateX(-105%)` 同为矩阵可插值平移，进出场过渡不受影响。

## 关联

- 关联概念：`concepts/mobile-scroll-chain-stall-under-fixed-overlay.md`
- 关联经验：`agent_lessons/26-1219-抽屉打开仅锁body溢出移动端背景滑动卡顿.md`
- 来源会话：26-1219-修复窄屏抽屉打开背景滑动卡顿