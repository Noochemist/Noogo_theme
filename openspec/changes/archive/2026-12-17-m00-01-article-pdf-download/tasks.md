# Tasks

## 1. 模板与文案

- [x] 1.1 将 `layouts/_partials/features/share.html` 中 `data-share-native` 按钮改为 `data-share-download`，可见文案与 aria-label、title 引用 i18n 的"下载 PDF"键；核实模板渲染后按钮语义与属性正确
- [x] 1.2 在 `i18n/*.toml` 5 语言文件中新增 `shareDownload` 文案键（ori 默认「下载」），核实各语言文件键存在且内容合理

## 2. 交互与样式

- [x] 2.1 在 `assets/js/features/share.js` 中新增 `onDownloadPdf()`（内部调用 `window.print()`），移除 `onNativeShare` 及 Web Share 分支，事件委托改为匹配 `[data-share-download]`，并清除不再使用的 native 提示节点；核实点击下载按钮打开浏览器打印对话框、SPA 换页后仍有效
- [x] 2.2 在 `assets/css/features/share.css` 中同步按钮类名与（如需）「下载」图标，移除已删除的 native 相关样式；核实卡片渲染无样式残留
- [x] 2.3 增强 `assets/css/features/print.css`：隐藏分享卡片与触发按钮、设置 `@page` 边距、为代码块/引用块/卡片补 `break-inside: avoid`、收敛链接样式；核实打印预览仅为文章正文且跨页不被切分
- [x] 2.4 清理 `share.html`/`share.js`/`share.css` 中 native（系统分享）遗留的标签、文案与注释；核实全库无 `data-share-native` 残留

## 3. 验证

- [x] 3.1 在 exampleSite 启动 `hugo server`，文章页打开分享卡片点击「下载」；核实弹打印对话框，选择「另存为 PDF」后生成文字型 PDF（可选中、可搜索），列表页无下载按钮
- [x] 3.2 SPA 切换另一篇文章后再次下载；核实打印内容为当前文章，且打印预览无导航/侧栏/评论区/页脚