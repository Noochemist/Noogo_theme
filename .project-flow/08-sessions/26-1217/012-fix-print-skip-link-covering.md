---
session_id: "012-fix-print-skip-link-covering"
project_root: "/Users/schore/zscodes/Noogo_theme"
agent: "DeepSeek-V4-Flash"
git_branch: "main"
git_commit: "d769092"
changes: []
---
# fix：打印 PDF 页角「跳到主要内容」跳转链接遮挡文字
- **时间**：2026-12-17
- **模型**：DeepSeek-V4-Flash
- **耗时**：约 15 分钟
### 用户输入
"生成的PDF每一页的左下角都有一个显示为 跳到主要内容 的链接是怎么回事？会遮挡文字。"
### 模型输出
"定位根因：`baseof.html` 渲染的无障碍跳转链接 `<a class="skip-link">`（`i18n "skipToContent"`，中文「跳到主要内容」）由 `accessible.css` 以 `position: fixed; top: -48px` 藏在视口外、仅键盘聚焦时可见；打印分页时浏览器把 `position: fixed` 元素固化到每个打印页上，于是每一页左下角都出现该链接并遮挡正文。修复：在 `print.css` 的 `@media print` 隐藏列表补入 `.skip-link`，与导航/侧栏/评论区等同列隐藏；重新构建后产物 `public/css/features/print.*.css` 已确认规则随 `!important` 打包生效。"
### 改动文件
- `HugoMedia/assets/css/features/print.css`（修改：`@media print` 隐藏列表新增 `.skip-link`）
### 验证结果
- `hugo` 构建通过，产物 `public/css/features/print.b2ce….css` 内 `@media print{…nav.skip-link[class*=…]…}` 命中。
### 遗留问题
- 无。
### 下一步
- 无（用户确认即可）。