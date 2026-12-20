# 按钮换页语义的页起点锚点定位与开关无关的跳转兜底

- **中文**：按钮换页语义的页起点锚点定位与开关无关的跳转兜底
- **English**：Page-Start Anchoring for Button Semantics and Switch-Independent Jump Fallback

## 定义

无限滚动长列表中，「滚动追加载」与「按钮换页」是两套语义，各自需要不同的视口策略；同时，功能开关关闭时，开关专属 JS 模块完全不存在，交互兜底必须由开关无关的常驻模块承载：

1. **页起点锚点定位**：以「文档绝对坐标」（`element.getBoundingClientRect().top + window.scrollY`）登记每个已叠加载页码的首张卡片位置（`pageStarts` 表）。手势触发加载只做锚点补偿、不动视口（保持阅读位置）；按钮触发则在加载/平移完成后把目标页首卡 `window.scrollTo({top, behavior:'smooth'})` 定位到视口顶部。「URL 已变、视口没动」在长列表中对用户感知等同无响应。
2. **开关无关的常驻兜底**：`bindJump` 等跳转处理写在「按开关条件加载」的 `infinite.js` 内时，开关关闭 = 模块不存在 = 表单无 JS 接管；而原生 `<form>` 无 `action` 提交即原地刷新当前 URL。因此把「分页跳转表单」的通用接管抽为独立常驻模块独立挂载（不随功能开关加载/卸载），开关相关模块接管同一表单时打标记让位，避免双处理。

## 要点

- 已叠加载页「仅平移页码」时同样要调用锚点定位——`shiftCurrent` 平移后必须 `scrollToPageStart`，并重置顶部触发臂（`prevArmed`），防止平滑定位滑过触发区时连带自动追加载前页。
- 前插（加载上一页）后需把新增高度整体下移既有页码坐标，坐标表才保持正确。
- 常驻兜底与 SPA/非 SPA 兼容：`window.location.assign` 原生导航与上一页/下一页 `data-no-swup` 语义一致。
- 功能模块的条件加载（`features/index.js` 按 `data-features` 动态 import）决定「某个能力只在开关打开时存在」；凡交互必须有渐进增强始终可用，兜底须放常驻模块。

## 关联

- 关联术语：就地叠加载（Stacked In-place Loading）、页起点坐标表（Page-Start Coordinate Map）、条件加载（Conditional Module Loading）、渐进增强兜底（Progressive-Enhancement Fallback）
- 来源会话：26-1219-分页按钮视口定位与跳转兜底修复