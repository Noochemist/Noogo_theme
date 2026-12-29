# CSS 文字折行背景（box-decoration-break）

- **中文**：CSS 文字折行背景（行内高亮标记）
- **English**：CSS `box-decoration-break`（Per-Line Inline Background / Highlight Marker）

## 类型

技术 / 规范（CSS 渲染装饰）

## 用途

- `box-decoration-break: clone`（旧 WebKit 前缀 `-webkit-box-decoration-break: clone`）：让**行内元素**跨行时，每一行文字片段都独立绘制 `background` / `padding` / `border-radius`，使背景随行尾截止，而不是覆盖整块盒子的矩形。
- 用于「高亮标记」效果：仅给文字本身加半透明底保证可读性，不遮挡其背后的图片或其他内容。

## 在本项目中的角色

xhs 卡片图片封面叠加层（`.xhs-text-cover--overlay .xhs-text-cover__mark`）：亮点（lead）与描述（desc）文字压图显示时，只给文字加半透明黑底，行尾即背景结尾，背景图片本身不受整层遮罩遮挡。

## 选型理由

- **关键约束**：`box-decoration-break: clone` 只对**行内盒**的换行片段生效；块级盒（含 `display: -webkit-box` 的 `-webkit-line-clamp`、以及被 flex 容器块级化的子元素）不会按行切分，背景仍是整块矩形。
- 因此叠加层**放弃 `-webkit-line-clamp`**（其 `display: -webkit-box` 会把行内子元素块级化），改用 `max-height`（等行高乘积）做行数截断；文字外层包一个 `display: inline` 的 `<span>` 承载背景与 `box-decoration-break: clone`。
- 需同时声明 `-webkit-box-decoration-break: clone`（Safari / 旧 WebView 前缀）与标准 `box-decoration-break: clone`。
- 行内元素的上下 `padding` 不撑开行高（只向外扩展背景），故 `max-height` 仍按 `line-height × 行数` 精确计算，裁切干净无半行残留。

## 关联

- 来源会话：26-1229-004 xhs-card-refactor-highlight-desc