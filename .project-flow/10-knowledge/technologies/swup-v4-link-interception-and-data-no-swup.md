# swup v4 链接拦截机制与 data-no-swup

- **中文**：swup v4 链接拦截机制与 data-no-swup
- **English**：swup v4 Link Interception and data-no-swup

## 定义

swup v4 通过 `delegate-it` 对文档做**全局事件委托**拦截所有 `a[href]` 的同源点击（`linkSelector: 'a[href]'`）。关键机制：

- `shouldIgnoreVisit(href, { el, event })` **不检查 `event.defaultPrevented`** — 就地点击拦截（如无限滚动分页按钮）即使已 `preventDefault`，只要事件继续冒泡到达 document 委托层，swup 仍照常发起整页 SPA 替换，形成「就地加载 + 整页导航」双重加载。
- 默认 `ignoreVisit` = `(url, { el }) => !!el?.closest('[data-no-swup]')` —— swup v4 内建约定：命中 `[data-no-swup]` 的链接直接跳过 SPA 接管，交给浏览器/页面自身处理。
- 同源判定用 `Location.fromUrl(href).origin` 与当前 origin 比较；新窗口（metaKey/ctrlKey/shiftKey）与 `options.ignoreVisit` 命中同样跳过。

## 要点

- 凡页面自身要在 `click` 上做就地处理（拼接 URL、防抖、叠加载）且不想被 swup 抢走的目标，必须同时满足：① 模板给链接加 `data-no-swup`（源头让 swup 委托忽略）；② 就地脚本 `event.stopPropagation()`（让事件到不了委托层）——**双保险**。仅 stopPropagation 依赖委托层的 DOM 位置，仅 data-no-swup 依赖元素仍为 `<a href>`；两者互补。
- `data-no-swup` 在 v4 中既是默认 ignoreVisit 的实现约定，也应在 swup 配置 `ignore: [...]` 显式声明以双保险。
- 排查「SPA 下某交互疑难杂症」时先确认：该元素是否为 `<a href>`、同源、无 data-no-swup；三步全否再看页面自身逻辑。
- 本主题规则：事件语义上等同于「整页切换」的走 swup（如页码跳转），语义上「就地增强」的走 `data-no-swup` + stopPropagation（如上一页/下一页无限滚动）。

## 关联

- 关联术语：SPA（Single Page Application）、事件委托（Event Delegation）、data-no-swup
- 来源会话：26-1219-无限滚动分页修复与开关排版验证