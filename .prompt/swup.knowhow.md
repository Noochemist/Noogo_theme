# swup SPA 知识库（HugMedia 主题实践沉淀）

> 本主题基于 swup v4 做 SPA 导航，开发中 **swup 是问题出现最多的依赖**（无限滚动残留实例、多语言切换异常、评论/公式/图表不显示、左侧导航重载……）。本文汇总基础用法 + 全部实证解法，作为未来开发指引。
>
> 关联文档：编码规范 `hugo_coding_conventions.md`（§4/§7.2/§7.6/§7.8/§7.9/§7.12/§7.13/§7.14/§7.17，坑点细节）；调研实施 `scheming/research.implement.md`（§三/十七/二十，根因分析全链）。本文是速查索引，深度排查可反查两文档。

---

## 一、先说结论：五个「一」原则

1. **一类脚本一个家**：凡 `<script>/<link>` 一律不放 `#main-content` 容器内（换页 innerHTML 替换后不执行）——公式/图表用**容器外 loader 动态注入**，第三方（评论）用**容器外 JS「挂载点 + 运行时 append」**，`data-no-swup` 类静态资源或整页导航。
2. **一个状态一个去处**：`body` 与 header/footer 主体**不随 swup 替换**（常驻）；凡由**当前页上下文**生成的区块（语言切换块、链接带页参数等）必须进 swup 容器随换页刷新；常驻 DOM 的状态（active 高亮、`body.is-page` 等）由 JS 在换页后**重算**，勿写死在模板。
3. **一个实例一次复活**：换页先 `destroy()` 旧实例再 `init()` 新容器；所有引用旧 DOM 的入口统一过**存活断言**（`.isConnected`），地址栏改写等全局副作用例外处理。
4. **一个事件一处重挂**：动态模块在 `theme:content-replaced` 处重挂；**只挂一次**的全局监听（topbar/侧栏状态同步）不进 rewire 列表。
5. **一个容器一赔到底**：容器选择用**服务端排他法**——常驻要「全局输出 + CSS 显隐 + JS 同步类」，只在某页出现的额外容器（如文章页抽屉）放容器内按页重建，靠独立 id 与常驻者共存。

---

## 二、基础用法

### 2.1 初始化与容器

入口 `HugMedia/assets/js/spa/swup-loader.js`，`baseof.html` 中容器主体：

```html
<main id="main-content" class="swup-transition-fade">
```

配置要点（swup v4）：

| 配置 | 值 | 说明 |
|---|---|---|
| `containers` | `['#main-content', '[data-lang-switch]']` | 替换正文；**语言切换块必须一并进容器**（链接按当前页渲染，header 常驻会残留旧链接，见 §3.2） |
| `ignore` | `['[data-no-swup]', '.lang-switch__item']` | 语言项点击走整页导航（语言态涉及 `<html lang>`/Hugo i18n，必须整页）；`data-no-swup` 是 v4 内置约定 |
| `animationSelector` | `prefersReducedMotion ? false : '[class*="swup-transition"]'` | 系统「减少动效」时跳过动画直接替换 |
| `plugins` | `[preload, scroll]` | preload 悬停/触摸/焦点预取下一页；scroll 前进滚顶、后退还原，同尊减少动效 |

### 2.2 事件契约：`theme:content-replaced`

```js
swup.hooks.on('content:replace', () => {
  document.dispatchEvent(new CustomEvent('theme:content-replaced'));
});
```

- 这是**全主题动态模块的统一重挂信号**（toc/search/infinite/comments/share/i18n……），在 `features/index.js` 的 `rewire()` 中分发。
- 触发时机可安全读取**新页**的 DOM 与 `window.location`（见 §2.4）。

### 2.3 features/index.js 挂载机制（initOnce / rewire）

`HugMedia/assets/js/features/index.js`：

- **initOnce()**：整页首次加载跑一次——darkmode/smoothscroll/viewtoggle/share 这类全局无 DOM 依赖模块；topbar（汉堡/搜索折叠）也在此**一次挂载、不随换页重建**（导航固有行为 + 侧栏状态同步）。
- **rewire()**：由 `theme:content-replaced` 每次触发重跑——toc/codecopy/i18n/search/infinite/comments。规律：**换页先 destroy 旧实例再 init 新实例**。
- `mount()` 幂等（`featuresMounted` 标记），首载同时跑 initOnce + rewire，并订阅事件。

### 2.4 地址栏时序（swup v4 源码实证，排查跨页参数的关键）

点击导航链路（源码实证顺序）：

```
visit:start → createHistoryRecord（history.pushState 已写入新 URL 与 query）→ fetch 目标页 → 渲染 → 容器替换 → content:replace → page:view
```

**`history.pushState` 在抓取页面之前就已写入新地址**。因此 `theme:content-replaced` 触发时 `window.location` 已是新页地址，跨页参数（如搜索 `?kw=`）直接从地址栏读取即可，无需改用 `page:view`。

### 2.5 容器选择经验法则（排他法）

| 场景 | 归属 | 依据 |
|---|---|---|
| 正文内容 / 文章页专属抽屉 | 容器内，随换页整块换 | 需展示新页内容 |
| header / footer / body 本身 | 容器外常驻 | 不重挂、不闪烁 |
| header 内由当前页上下文生成的块（语言切换块） | **进容器** | 服务端按当前页渲染，残留旧链接 = 跳错页 |
| 由当前页上下文决定显隐/高亮的常驻元素（侧栏 active、分享按钮） | 容器外常驻 + JS 换页后刷新状态 | DOM 不重建，状态必须重算 |
| 公式 / 图表 / 第三方嵌入式脚本 | 容器外，JS 动态注入 | 容器内静态 `<script>` 不执行（见 §3.1） |

---

## 三、问题实录与解法

### 3.1 公式/图表首次打开不显示、刷新才出（容器内脚本不执行）

- **现象**：KaTeX/Mermaid 页面首载正常，SPA 换页进入时空白，整页刷新才渲染。
- **根因**：swup 换页以 innerHTML 替换容器，**容器内静态 `<script>/<link>` 被丢弃且新 HTML 中内嵌脚本不执行**——任何静态引用的脚本资源都不能进容器。
- **正确结构**：容器内只留**检测点**；`features/katex.html`、`features/mermaid.html` 做成**轻量按需 loader**（约 1KB 内联，置 `<head>`）：
  1. 检测：公式 = `#main-content` 文本含 `$$`；图表 = 存在 `.highlight[data-lang="mermaid"]`；
  2. 命中 → `document.head.appendChild` 动态注入 `<link>/<script>`（js.Build 产物），`loaded` 防重、`onerror` 复位；
  3. 渲染入口 = script `onload`（首载）+ `theme:content-replaced`（SPA 换页）。
- **关键洞察**：swup 只丢弃「**容器内静态节点**」，运行时 `appendChild` 动态注入的节点不受影响——「内容检测 + 动态注入」既免疫 SPA、又可按需。
- **loader 内联模板转义坑**：资源路径勿 `{{ ... | jsonify }}` 后包双引号（JS 上下文会把引号转义为 `\"` 进变量值，注入 404）；应 `var JS = '{{ $p | safeJS }}'` 单引号字面量（JS 上下文仅把斜杠转义 `\/`，运行等价）。

### 3.2 多语言切换异常：SPA 进入后切语言跳各语言首页（「链接记忆」）

- **现象**：文章**直接打开 URL**（整页加载）时互跳对应文章正常；从首页/列表**点卡片（SPA 进入）**后再切语言，多数跳各语言首页、偶发跳「上一次整页加载页面」的对应文章（例：ja 岳阳楼页切中文落在福尔摩斯中文页）。
- **根因**（排除法实证，矛头收敛到客户端 DOM）：
  1. `.lang-switch` 块链接由 `lang-target` **服务端按当前页渲染**（`$target.RelPermalink`），且块位于 header、`#main-content` **容器外**；
  2. swup 原本单容器 `['#main-content']`——SPA 换页只换正文，header 语言切换块**原样残留**为「上一整页加载页」的链接；
  3. 首页 SPA 进文章后残留的就是「首页链接」→ 点语言即进各语言首页；偶发跳旧文章同理。
- **修复**：容器扩为 `containers: ['#main-content', '[data-lang-switch]']`——切换块随每次换页用**新页服务端链接**整体替换；语言项点击仍 `data-no-swup`/`ignore` 走整页导航。
- **规则沉淀**：header 常驻 ⇒ **凡由页面上下文（`.RelPermalink`/active 态）生成的 header 区块必须进 swup 容器随换页刷新，勿依赖 JS 事后改写**。

### 3.3 评论系统不显示（第三方 `<script>` + 生命周期）

- **现象**：评论区首载正常，SPA 换页进入文章后评论区空白或死世界。
- **根因**：阅读页评论区在 `#main-content` 换页替换范围内；**第三方 `<script>` 直写在容器内会被丢弃**。
- **正确结构（挂载点 + 常驻注入）**：
  - `_partials/features/comments.html`（容器内）：只输出 `<div id="comments">` + `data-comments-*` 配置；`custom` provider 例外（可直接渲染页面前件 `commentsHtml`）。
  - `assets/js/features/comments.js`（主 bundle 常驻）：运行时 `appendChild` 注入第三方客户端——**runtime append 的 `<script>` 会正常执行**（区别于服务端渲染进 innerHTML）；首载与 `theme:content-replaced` 后重挂（注册进 `loadModule`/`MODULE_KEYS`/`rewire`）。
- **换页重挂须处理各方案生命周期**（换页容器是全新 DOM，旧实例的全局监听/回调仍在）：
  - disqus：脚本只注入一次，此后 `window.DISQUS.reset({reload:true, config})`（config 为函数，内 `this.page.url/identifier` 取当前 URL，**勿缓存旧页**）；
  - utterances / giscus：client.js 幂等，直接在新容器内重 append 即可（giscus 需完整 `data-*`，`data-mapping` 恒 `specific`）；
  - twikoo：先 `twikoo.destroy(elId)` 再 `twikoo.init(...)`，CDN 脚本全局去重（Set 缓存）；
  - waline：先销毁旧实例（`instance.destroy()`）并清空容器，再 `Waline.init(...)`。
- **giscus 细节**：语言键映射 `zh-hans→zh-CN`/`zh-hant→zh-TW`（白名单外直接生成无效 src）；`data-loading="eager"` 显式立即建 iframe（lazy 依赖交叉观察器，超长文章底部可能不触发）；讨论定位 `data-term` 按 `i18nCommentShare` 分立/合并运算，语言变化不可在已有讨论后切换配置。

### 3.4 无限滚动残留实例：文章页上滑出现「上滑看更多」、地址栏被改写

- **现象**：列表页进文章页后，滑到底部继续上滑，出现「上滑看更多」提示，地址栏被替换成首页分页地址并随上滑递增（`/page/2/ …`）。
- **根因双层**：列表页实例拥有全局 `wheel/touchmove/scroll` 监听并会 `history.replaceState` 改写；判断只依据**模块状态字段非空**，未校验引用元素**是否仍在当前文档**——SPA 换页后旧引用已离树（residual），任何校验不充分的入口都会继续消费它。
- **正确范式：单一存活断言兜底一切入口**。`isLive()` 检查 `state.pagination` 与 `state.grid` 均存在**且 `.isConnected`**；不活则就地 `destroy()` 并返回 false：
  - 手势/滚动/异步入口统一先过断言（`onWheel/onTouchMove/scrollListener/checkScroll/requestPrev/loadNext/loadPrev`）；
  - `syncUrlFromCurrent()`（改写地址栏的**唯一出口**）须额外断言引用 `.isConnected`——**离树引用的分支一律不得 `replaceState`**；
  - `loadNext/loadPrev` 在 `await fetchPage` **返回后再次断言**（防 fetch 在途时换页，把内容拼进已离树容器）；`finally` 收尾同样断言；
  - `appendPage/prependPage` 检查目标容器/哨兵 `.isConnected`；
  - `init()` 的「非列表页」提前返回分支调用 `destroy()` 统一清理。
- **原则**：SPA 下「元素在不在文档里」比「模块状态字段是否为空」更接近真相；地址栏改写这类全局副作用必须锚定到仍在文档中的 DOM 引用。

### 3.5 左侧主导航换页重载（swup 常驻模式）

- **现象**：首页进 Section 页时，顶部导航不重载但左侧导航整块重绘（闪烁/抽屉复位）。
- **根因**：主 sidebar 由 `home-xhs`/`section-xhs` 布局 partial 渲染在 `#main-content` **容器内**，随换页重建。
- **方案（编码规范 §7.17）**：主 sidebar 上移至 **baseof 根级、容器外**（`<main>` 之前），独立 id `xhs-sidenav-main`；`home-xhs`/`section-xhs` 删除原 sidebar 调用；文章页窄屏抽屉 `#xhs-sidenav` 保持容器内按页重建，独立 id 与常驻者共存；汉堡 `aria-controls` 双 id 同指。
- **显隐双保险**：`<body>` 服务端按 `.IsPage` 直出 `is-page`/`is-list`；SPA 换页 **body 不随容器替换**，需 JS 在 `theme:content-replaced` 后按新 `#main-content` 内是否存在 `article` 判定并刷新两个类（判定锚点用通用语义标签，不绑风格类名）；CSS `body.is-page #xhs-sidenav-main{display:none}` 特异性须高于断点显隐与抽屉位移块。
- **active 高亮重算**：侧栏常驻 ⇒ 保留旧页 active，换页后按 `location.pathname` 与各链接 `a.pathname`（均去尾部斜杠）比对重算 `active` + `aria-current`，不依赖服务端 `is-menu-current`。
- **生命周期**：常驻监听（事件绑定在容器外 DOM）在 `initOnce` 挂载一次、**不进 rewire**；`cleanup` 对称移除。

### 3.6 header 互斥按钮与动态分享链接（常驻 vs 新页上下文）

- **互斥按钮共存于常驻 header**：JS 每次换页刷新 `body.has-article`（文章页判定 `#main-content [data-pagefind-body]`，不绑风格类名），CSS 显隐切换；**勿用页级差异渲染**（SPA 下 header 不重挂）。
- **header 常驻 ⇒ 数据不能写死模板**：分享链接/标题与当前 URL 绑定，须 JS 运行时生成（`location.href` 去 query/hash + `document.title` 再 encodeURIComponent），swup 换页后重刷（`refresh()` 于 `theme:content-replaced`）。

### 3.7 搜索跨页高亮与 `?kw=` 参数清理

- **跨页关键词**：搜索结果链接带 `?kw=` → 文章页 `highlightFromUrl` 对 `data-pagefind-body` 高亮；挂载于首载 + `theme:content-replaced`，重跑前 `clearPageHighlights` 清残留（地址栏时序保证换页时可直接读 URL，见 §2.4）。
- **清空搜索框必须撤 kw**：用 `history.replaceState(history.state, …)` 删地址栏 `?kw=` 并 `clearPageHighlights()`，否则 kw 常驻 URL 高亮刷新也清不掉；**`replaceState` 须原样保留 `history.state`（swup 的历史状态），否则破坏后退链**。

### 3.8 数字开头锚点 id 搞崩功能链（导致评论区不显示）

- **现象**：文章只要存在数字开头标题（`## 1. xxx`），评论区整段不显示。
- **根因双层**：① Hugo 为 `## 1. Why...` 生成 `<h2 id="1-...">`（数字开头）；② toc.js 用 `querySelector('#1-…')` 校验——**`#1-...` 不是合法 CSS 选择器**，首例即抛 DOMException；而 `rewire()` 的串行 await **无 try/catch**，toc 排在 comments/search 之前，一崩整链中断。
- **修复范式**：凡 id 来自第三方/用户内容，**禁止拼接进 `querySelector/$`**——要么 `getElementById`，要么 `CSS.escape(id)` 后再拼选择器。features 链上「耗一次渲染的模块（toc）可直接影响后续评论/搜索」——关键链路节点需保证不抛。

### 3.10 换页后红框套住 header 链接（焦点残留 + :focus-visible 首交启发式）

- **现象**：从其他页 SPA 切到首页时，偶发左上角「站名 + favicon」被**红色粗框**套住；常出现在**代码更新 + 强制刷新**后的**第一次**切首页，随后再切不再出现。
- **根因两层**：
  1. 红框来源 = `features/accessible.css` 全局 `:focus-visible { outline: 2px solid var(--color-accent) }`——样式落在常驻 header 的 `.xhs-logo` 链接上；
  2. **首次指针交互启发式**：整页加载后第一次点击导航链接时，浏览器输入模态未定，会把该次点击焦点误判为「键盘焦点」，`focus-visible` 匹配从而显示焦点环；此后鼠标交互历史确立不再误判——这正好解释「首切必现、再切不现」；
  3. 因 swup 只替换 `#main-content`，header 常驻且**残留导航链接焦点**，红环换页后不消失。
- **修复（swup-loader.js content:replace 钩子内做焦点交接）**：换页后若 `document.activeElement` 是容器外常驻的可聚焦元素（`A`/`BUTTON` 且不 `closest('#main-content')`）则 `blur()` 释放回 body；输入控件（搜索框等）保留键入焦点。焦点（含键盘后手）交还 body 符合 SPA 常规焦点语义，不破坏可访问性。
- **判别要点**：`.xhs-logo` 自身无 focus/border 样式，凡「红框 + 仅首次出现」类现象先查全局 `:focus-visible` 是否被「残留焦点」触发，再查代码是否主动释放焦点。

### 3.9 汉堡抽屉复用与多页同 id 互斥

- 契约：`[data-nav-drawer-toggle]` → `aria-controls`（目标 id）→ `body.nav-drawer-open` → `.xhs-sidenav`；新抽屉复用即联动，JS 零新增。
- **多页同 id 互斥出现可行**：顶栏按钮在容器外常驻、swup 换页只替换容器内内容——容器外的常驻抽屉与容器内按页出现的抽屉**用不同 id 并存**（`xhs-sidenav-main` 常驻 / `xhs-sidenav` 页内），互不冲突。

---

## 四、开发铁律（checklist）

新增/改动任一功能前过一遍：

- [ ] **脚本归属**：新增 `<script>/<link>` 是否放进了 `#main-content` ？——一律容器外；第三方/私有依赖用「挂载点 + 运行时 append」，公式/图表用容器外 loader。
- [ ] **容器选择**：页面上下文生成的区块是否进容器/常驻妥善处理？header 内动态块必进容器；常驻 DOM 的状态（active、显隐类）由 JS 换页后重算。
- [ ] **实例生命周期**：换页是否先 `destroy()` 再 `init()`？异步回调和全局监听是否过 `.isConnected` 存活断言？离树引用一律禁止 `replaceState`。
- [ ] **重挂信号**：DOM 依赖逻辑是否都在 `theme:content-replaced` 处重挂、且只在首载跑一次的不进 rewire？
- [ ] **地址栏改动**：`history.replaceState` 是否原样保留 `history.state`？是否在离树场景下发出？
- [ ] **选择器安全**：id/类名来自内容时用 `getElementById` 或 `CSS.escape`，禁止直接拼 `querySelector`。
- [ ] **构建实证**：改完 `hugo --quiet` 构建，确认产物中代码落盘、无未引用资源进容器。

## 五、相关文件地图

| 文件 | 职责 |
|---|---|
| `HugMedia/assets/js/spa/swup-loader.js` | swup 初始化：containers/ignore/plugins + `theme:content-replaced` 广播 |
| `HugMedia/assets/js/features/index.js` | initOnce（一次性挂载）/ rewire（换页重挂）/ mount 幂等总入口 |
| `HugMedia/layouts/baseof.html` | 容器 `<main id="main-content">`、常驻侧栏、body `is-page/is-list` 直出 |
| `HugMedia/assets/js/features/*.js` | 各功能模块（toc/search/infinite/comments/share/topbar……） |
| `HugMedia/assets/js/features/katex-loader.js` 等 | 公式/图表按需 loader（容器外动态注入范式） |
| `.prompt/hugo_coding_conventions.md` | 坑点细节：§4/§7.2/§7.6/§7.8/§7.9/§7.12/§7.13/§7.14/§7.17 |
| `.prompt/scheming/research.implement.md` | 根因分析：§三/十七/二十 |