# 固定浮层下的移动端触摸滚动链间歇冻结

- **中文**：固定浮层下的移动端触摸滚动链间歇冻结
- **English**：Touch Scroll Chain Stall under Fixed Overlays

## 定义

移动端（iOS Safari）触摸滚动中，当视口内新增可见的 `position: fixed` 浮层/抽屉时，若这些层未被钉为独立合成层（身份变换/不透明层被 Safari 折叠回普通绘制层），或内部滚动区带有 `overscroll-behavior: contain`，或根滚动容器被 `overflow-x: hidden` 复合化成 scroll container，滚动链便会发生「固定层 → absolute 降级重绘同步 → 间歇重建对齐」的冻结：背景页面向上滑动一段即停止，须等手势超时重启才能继续。

## 要点

- **方向不对称**：iOS 对「新滚动段」须跨层重判手势归属、对「回落既有位置」不重判——故上滑停、下滑顺。
- **桌面触控板正常**：wheel 事件不参与移动端 touch 命中归属链。
- **剩余差异判定法**：将「出问题状态 vs 正常状态」的全部差异逐项列出，逐一排除后，只可能在合成层、滚动链断点、根滚动容器三类；本轮四轮收敛即用此法定位到「固定层合成/滚动链断链」三差异叠加。
- **修复三件套**：
  1. 浮层打开态身份变换改 `translate3d(0,0,0)` / `translateZ(0)` + `will-change` + `backface-visibility:hidden` 钉化合成层；
  2. 非模态浮层内部滚动区在移动端 `overscroll-behavior: auto`（边界溢出自然落回背景），桌面轮滚场景保留 `contain` 防链到页面；
  3. 移动端根容器 `overflow-x: clip`（`@supports` 回退 `hidden`）——clip 纯裁剪、不令 html 成为 scroll container。
- 视觉遮罩恒 `pointer-events: none` 与「document 级点击外部关闭」是移动端弹层正确组合，但它是**必要不充分**条件——排查时勿仅停留于此。

## 关联

- 关联术语：合成层钉化、身份变换、固定层降级、滚动链、溢出滚动行为、根滚动容器、非模态浮层
- 关联技术：`technologies/css-compositing-layer-hints.md`、`technologies/css-overscroll-behavior.md`
- 来源会话：26-1219-修复窄屏抽屉打开背景滑动卡顿