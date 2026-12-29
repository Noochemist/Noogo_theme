# Hugo Media 主题编码规范（Coding Conventions）

> 汇总自 2026-11-16 起历次编码沉淀的规范，及 Hugo v0.168 目录适配。供后续编码参考。

## 0. 协作与交互
- 敏感命令前先播 `say 'hello'` 提示音（规则见 `.trae/rules/project_rules.md`）；完成任务前播 `say 'good'`。
- 阶段编码一次只做当前阶段，不越界；交流默认中文（代码与术语用英文）。

## 1. 项目结构
```
drhugo_theme/          # 仓库根，容纳多个 Hugo 主题
├── HugMedia/          # 当前主题（顶层 layouts / assets / hugo.toml）
│   └── exampleSite/   # 演示站点（符号链接引用主题，构建无需 -t，见项目规则 §6）
└── .prompt/           # 设计 / scheming / 编码流程文档
```

## 2. Hugo 目录规范（v0.168）

### 2.1 layouts/ 顶层结构
```
layouts/
├── _markup/       # render hooks（render-codeblock.html）
├── _partials/     # 可复用 partial
├── _shortcodes/   # 自定义 shortcode
├── baseof.html
├── home.html      # 首页
├── page.html      # = 旧 single.html
├── section.html   # = 旧 list.html
├── taxonomy.html / term.html   # 取代旧 terms/term 组
└── home/section/taxonomy/term.rss.xml   # root 级 RSS
```
- **不用** `_default/single.html`、`_default/list.html`、`_default/rss.xml`。
- shortcode 命名：描述性短名（`audio`、`callout`…），不加 `layout_` 之类前缀。

### 2.2 风格分发（多社交风格）
- 根级模板经 `partial (printf "%s/%s-%s.html" $kind $kind $style)` 分发到 `_partials/home/home-xhs.html` 等。
- 未实现风格显式回退：根级声明 `$implemented := slice "xhs"`，不在清单一律回退 `xhs`（Hugo 找不到模板直接报错，无静默回退）。
- 子组件同理：`_partials/nav/nav-{style}.html`、`cards/card-{style}.html`、`section/section-{style}.html`。
- taxonomy/term 复用 section 结构 + 统一 `.Paginate .Pages`，保持分页体验一致。

### 2.3 RSS（root 级）
- home/section/taxonomy/term 各自独立 `*.rss.xml`，接收 Page 对象（`.RegularPages` 取下辖页面）；`[outputs]` 需声明 `"RSS"`，`[services.rss] limit` 控条数。
- `_partials/terms.html` 是**可复用 partial**（渲染某页所属术语清单），不是 `_default/terms.html` 布局（后者已废弃）。

### 2.4 Front matter
- `published:` 是 `publishDate` 别名，模板统一读 `.PublishDate`（勿用 `.Published`）；archetype 已含 `date/created/published/draft`。

## 3. 内容与多语言（五语）
- 语言：zh-hans / en / ja / ko / vi；`content/{lang}/` 各设 `contentDir`，同构对译。
- Front matter 必含 `title/date/published/tags/categories`。
- 语言切换按钮放右上角：图标 + 简短标签 `shortLabel`。
  - **自定义语言字段必须放 `[languages.xx.params]`**：点语法访问 `site.Language.shortLabel` 会报错 `can't evaluate field …`；须用 `site.Language.Params.shortLabel` 读。
  - 两级回退：触发按钮 `Params.shortLabel | default label`，下拉固定显示 label 全称。
  - 触发按钮 `white-space:nowrap; flex-shrink:0` 防折行；≤600px 仅隐藏触发钮 label，下拉项文字始终可见。
- **语言切换目标解析（`_partials/pages/lang-target.html`）**：切换菜单遍历 `hugo.Sites`，各目标语言链接由 `lang-target` 三级解析——① `.AllTranslations` 自动配对（同 `translationKey` 或同相对路径）；② 未命中按「文件路径去扩展名 + 目标站点 `GetPage`」兜底（束内页 `posts/x/index.md` 退为 `posts/x`，同路径命中束或平铺 `posts/x.md`），兼容异构对译（示例站 `guwen-yueyanglou`/`holmes-study-in-scarlet` 即 zh-hans 束、余语言平铺）；③ 仍无 → 该语言首页。**目标确定可预期：有对应文章跳对应文章页、无对应跳首页**。
- **对译约定**：优先保持两语相对路径一致（自动配对即命中）；**同 basename 的束↔平铺异构（`index.md` ↔ `.md`）亦属自动配对范畴、无需 `translationKey`**；仅当文件名不同的语义对译才须显式加 `translationKey`，否则自动配对与结构兜底都无法识别、会落回首页。

### 3.1 导航图标（风格专属 + 通用 + 默认三级回退）
- `assets/icons/nav/` 存**所有风格通用**图标，文件名 = 菜单项 `identifier`（home/posts/about/coding/…）。
- 风格专属图标存 `assets/icons/nav/{style}/`（如 `nav/xhs/`）；**三级回退**：先取 `icons/nav/{style}/{identifier}.svg`，缺失回退 `icons/nav/{identifier}.svg`，再缺失回退 `icons/nav/default.svg`（默认占位图标，保证新增无图标菜单项也有统一占位）。
  ```go
  $icon := resources.Get (printf "icons/nav/%s/%s.svg" $style .Identifier)
  {{- if not $icon }}{{ $icon = resources.Get (printf "icons/nav/%s.svg" .Identifier) }}{{ end }}
  {{- if not $icon }}{{ $icon = resources.Get "icons/nav/default.svg" }}{{ end }}
  ```
- 统一 Tabler 描边图标（`stroke="currentColor"`）；`openicons/` 为候选库（tabler/lucide/bootstrap/heroicons/feather），选中后复制进 `nav/`（通用）或 `nav/{style}/`（专属）。
- 内联尺寸由 CSS `.menu-ico svg { width/height:1.15em }` 覆盖源 SVG。

### 3.2 功能级共享图标
- 跨风格 feature 图标存 `assets/icons/features/`（如 sun/moon），用 `resources.Get` 渲染，缺失静默跳过。
- 样式参照 `lang-switch.css` 的 `.lang-switch__trigger`：用统一令牌（`--input-height`/`--color-line`/`--radius-md`/`--color-surface`），hover 边框转 `--color-brand`；不用浏览器默认按钮外观。
- 亮/暗双图标按 `html[data-theme='dark']` 显隐切换。

## 4. 主题特性（features）
- 无障碍：`baseof.html` 顶部 `skip-link` 跳主内容。
- 暗黑：功能启用/配置由 `partialCached features-enabled.html` / `features-config.html` 输出到 `<html data-features/data-config>`。
- SPA（swup v4）：`#main-content` 容器 + 过渡动画；换页后广播 `theme:content-replaced`，动态模块据此重挂。
  - **header 常驻 ⇒ 依赖「当前页上下文」的 header 区块必须进 swup 容器随换页刷新**：语言切换块 `[data-lang-switch]` 的链接由服务端按当前页渲染，若只在 `#main-content` 单容器下 SPA 换页，会残留上一整页加载时的旧链接（首页残留 `/en/`、`/ja/` 等首页链接 → 文章页切语言误跳各语言首页；或残留旧文章链接 → 误跳旧文章）；故 `containers: ['#main-content', '[data-lang-switch]']`。规则：凡 header 内由页面上下文（`.RelPermalink`/active 状态）生成的区块，一律加入 swup 容器，勿依赖 JS 事后改写。
- 公式/图表：KaTeX/Mermaid 客户端渲染库与初始化监听置于 `<head>` 全站注入（仅受 `features.math/mermaid` 全局开关，**不再按页面 `math` 前件条件**），且必须在 swup 容器 `#main-content` 之外。原因：swup 换页以 innerHTML 替换容器，内嵌 `<script>/<link>` 不会执行；放容器内必然「首次打开不显示、刷新才出」（2026-11-25 修复）。首次渲染靠 `DOMContentLoaded`，SPA 换页靠 `theme:content-replaced`。
- 搜索（Pagefind 1.6.0）：配置位于主题根 `pagefind.yml`，**不写 glob**（默认 `**/*.html` 全量扫描，新增/移动/嵌套任意 Content 子目录自动适配，无需改配置）；索引范围由页面标记把关——文章页 `div.xhs-content[data-pagefind-body]` + `h1[data-pagefind-title]` 只索引正文，首页/列表/分类等非文章页由 baseof 对 `<html>` 输出 `data-pagefind-ignore` 整页排除（`{{ if not .IsPage }}`）；`exclude_selectors` 仅兜底正文内代码块/图表。pagefind 从主题根读取配置（`site: exampleSite/public`），`search` 开关或 `npm run build` 串联。
- 高亮（双轨）：① Pagefind `excerpt` 自带 `<mark>` 不可抹除；② 自定义 TreeWalker 对完整匹配词加 `search-ui__m-exact`。正文高亮用软底描边防干扰。
- 跨页关键词：搜索结果链接带 `?kw=` → 文章页 `highlightFromUrl` 对 `data-pagefind-body` 高亮；挂载于首载 + `theme:content-replaced`，重跑前 `clearPageHighlights` 清残留。
  - **查询词有效性分层**：≥2 字符的词都算有效；单个 CJK 汉字/假名/谚文也算完整关键词（真实需求如搜"的"），仅拉丁/数字单字符视为噪声过滤。
  - **清空搜索框必须撤 kw**：用 `history.replaceState(history.state, …)` 删除地址栏 `?kw=` 并 `clearPageHighlights()`，否则 kw 常驻 URL，高亮刷新也清不掉；`replaceState` 须原样保留 `history.state`（swup 历史状态），否则破坏后退链。
  - **输入即实时高亮正文**：正文高亮统一入口 `bodyHighlight(terms)` 有两类驱动——URL `?kw=`（首载/换页）与当前输入词（`runSearch` 触发）；空输入分支无条件 `clearPageHighlights()`，否则 URL 无 kw 时正文高亮会残留。
  - **聚焦非空输入需重跑搜索**：收起面板走 `clearResults` 清空内容，此时仅 `openUi` 显示的是空面板；须用 `focusin` 委托在"输入非空且面板未激活"时重新 `runSearch` 出结果。
- 分页 / 双向无限滚动：
  - 根级算 `$pager := .Paginate`，以 `(dict "page" . "pager" $pager)` 传风格 partial；风格层只消费页集，不再算分页。
  - 功能层 `_partials/pagination.html` 只输出通用钩子（`.infinite-pagination` + `data-*`）；JS/CSS 只消费通用类，**不得写风格类名**；各风格外观用 `[data-infinite-pagination]` 实现。
  - 渐进增强：无 JS / SEO 时原生链接可点；页码跳转由 JS 增强（非前端 fetch JSON）。
  - `features/infinite.js` 由 `features/index.js` 按 `data-features` 含 `infinitescroll` 动态 import；**swup 换页必须先 `destroy()` 再 `init()`**。网格容器 `data-infinite-grid`，卡片复用 `cards/card-{style}.html`。
  - 配置：`[pagination] pagerSize / path`，`[params.features].infiniteScroll`。

## 5. HTML/JS/CSS 约定
- HTML partial 顶部 `{{- /* 中文说明 */}}` 注释。
- CSS 按特性拆 `assets/css/features/*.css`，经 Hugo 管道合并指纹。
- 样式路由 `body class="style-{{ site.Params.style }}"`；功能开关 `data-features` 与 JS 端 feature 检测保持一致。

## 6. 内容示例（示例站点）
- 覆盖全部特性（公式/Mermaid/图片/音频/视频/代码高亮/阅读计时）。
- 文学片段：《岳阳楼记》《血字的研究》多语对译；`projects/` 用于差异测试。

## 7. 坑点与可复用解法
### 7.1 触控板上滑反复跳动（infinite.js）
高频小步进 + 惯性长尾与原生橡皮筋拉锯所致。组合治理：
1. 回弹动画期全量吸纳滚轮（计入动画目标，不打断）；
2. 惯性尾段窗口（`WHEEL_TAIL_MS≈400ms`）内正向滚轮按 `≈0.5` 权重打折计入，防空白区被瞬间弹起；
3. 反向 delta 软回退而非硬收；
4. 单次滚轮位移上限（`≈150px`），只拦极端惯性加速；
5. 根级 `overscroll-behavior-y:none` 消除橡皮筋；左栏导航 `contain`；
6. 触发阈值用视口高度 3/10（由 2/5 调整）且**touchEnd 才回落**；
7. 回落时长随位移自适应（基础 160ms + 0.35ms/px，上限约 420ms）。

### 7.2 SPA 与动态实例协作
- 换页先 `destroy()` 旧实例再 `init()`，防监听器/观察器叠加；DOM 依赖操作等 `theme:content-replaced` 再执行。
- **swup v4 地址栏时序（源码实证）**：点击导航先 `visit:start`，**抓取页面之前**就 `createHistoryRecord`（`history.pushState` 已写入新 URL 与 query，来自 `visit.to.url`），之后才 fetch→渲染→容器替换→`content:replace`→`page:view`。因此 `theme:content-replaced` 触发时 `window.location` 已是新页地址，跨页参数（如搜索 `?kw=`）可直接从地址栏读取，无需改用 `page:view`。

### 7.3 语言对象自定义字段放 params（详见 §3）
- `langs.Language` 点语法访问自定义字段报错；用 `[languages.xx.params]` + `site.Language.Params.shortLabel | default label` 读取。

### 7.4 Hugo 环境与安全（v0.168+）
- `js.Build` 打包 npm 依赖（swup / KaTeX / Mermaid 等）只从站点工作目录向上查找 `node_modules`；依赖必须装在**站点根**（`hugo.toml` 同级，`HugoMedia/exampleSite/package.json` 为声明来源），主题目录内的 `node_modules` 不被解析。
- 默认 `[security] node.permissions.allowread = ['.']` 已覆盖站点根 node_modules，无需放行；仅当 node_modules 位于站点工作目录之外（如符号链接指向的主题目录）时，才需在站点 `hugo.toml` 放行 `'../node_modules'`，否则 `js.Build` 报 not allowed。

### 7.5 锚点跳转偏移（scroll-margin-top 一劳永逸）
- 首选 CSS：`main [id] { scroll-margin-top: calc(var(--navbar-height,3.25rem) + 1rem) }`，原生 hash / `scrollIntoView` 均遵守。
- JS 手动滚动忌 rem 陷阱：`parseFloat('3.25rem')` 得 3.25 却被当 px；须按单位换算（`endsWith('rem')` 时乘根字号，默认 16）。
- CSS 与 JS 数值保持一致（导航高 + 1rem），两路径落点视觉统一。

### 7.6 汉堡抽屉契约复用
- 契约：`[data-nav-drawer-toggle]` → `aria-controls`（目标 id）→ `body.nav-drawer-open` → `.xhs-sidenav`；新抽屉复用即联动，JS 零新增。
- 桌面隐藏附加抽屉加独立类，窄屏被既有媒体块覆盖；多页同 id 互斥出现可行（顶栏按钮容器外常驻、swup 换页替换容器内内容）；TOC 候选高亮只绑首个 `.toc`（如需可枚举全部）。

### 7.7 共用 partial + 双条件渲染
- 复用内容抽一份 partial 两处调用（如文章页左栏与窄屏抽屉共用 `page-sidebar-xhs.html`），杜绝双份维护漂移。
- 可选段整体兜底 `{{- if or $toc $tags }}`，小节内再 `{{ with }}` 省略空项，避免空轨道/多余分隔线。

### 7.8 顶栏互斥显隐 + SPA 动态链接 + 分享卡对齐（分享模块范式）
- **互斥按钮共存于常驻 header**：JS 每次换页刷新 `body.has-article`，CSS 显隐切换；**勿用页级差异渲染**（SPA 下 header 不重挂）。文章页判定 `#main-content [data-pagefind-body]`（Pagefind 正文容器锚点），不绑风格类名。
- **隐藏要作用在包裹盒上**：flex 容器中子按钮 `display:none` 不占位，但外层包裹盒（inline-flex）仍是 flex item 留 gap；如 `body:not(.has-article) .share-wrap { display:none }`。
- **header 常驻 ⇒ 数据不能写死模板**：分享链接/标题与当前 URL 绑定，须 JS 运行时生成（`location.href` 去 query/hash + `document.title` 再 encodeURIComponent），swup 换页后重刷。
- **平台分享端点集中一张表**：各平台 URL 模板收敛在 `features/share.js` 的 `SHARE_URLS` 映射；新增平台就位三处——图标 `icons/socials/{key}.svg`、i18n 键 `share_<key>`、映射行，再于 `[params.share].platforms` 启用。
- **Web Share API 渐进增强**：「更多」按钮**常驻可见**，点击优先 `navigator.share`，不支持（如 http 非安全上下文）降级复制并提示 `shareNativeUnsupported`；CSS 提供 `[hidden]{display:none!important}` 防 flex 覆盖隐藏。
- **窄屏卡片完全显示靠 JS 测量 clamp**：卡片 `absolute` 定位的 containing block 是分享按钮（`.share-wrap`），写死 `left` 相对按钮而非屏幕——纯 CSS 无法同时约束左右不超屏；`open`/`resize` 时测量按钮与视口，把期望视口左坐标 clamp 进 `[8, vw-cardW-8]` 再折算成相对按钮的 left（宽屏清除内联定位，`right:0` 默认）。
- **两套社交配置**：`[params.social]`=站点所有者账号入口；`[params.share]`=把当前页转发给访客的公开端点。二者图标可复用 `socials/` 目录，但分享列表不得混入 blog/rss/email 等无公开分享端点的项。

### 7.9 客户端渲染脚本防 swup 丢弃：放在容器外 + 按需 loader 动态注入
- **原理**：放在 `#main-content` 内的 `<script>/<link>` 会随 swup 换页被 innerHTML 替换丢弃，新 HTML 内脚本不执行，表现为首次打开不显示、刷新整页才出现——**任何静态引用的脚本资源都不能进容器**。
- **正解（2026-11-30 演进，取代旧「全站常驻」守则）**：`features/katex.html`、`features/mermaid.html` 改为**轻量按需 loader**（置于 head、约 1KB 内联）：
  1. 检测依据：公式 = `#main-content` 文本含 `$$`；图表 = 存在 `.highlight[data-lang="mermaid"]`；
  2. 命中才 `document.head.appendChild` 动态注入 `<link>`/`<script>`（js.Build 原生产物），`loaded` 标志防重复加载、`onerror` 复位可重试；
  3. 渲染入口 = script `onload`（首载）+ `theme:content-replaced`（SPA 换页），沿用 `window.katex`/`window.mermaid` 就绪守卫。
- **关键洞察**：swup 丢弃的是「容器内静态节点」，动态 `appendChild` 注入的节点不受影响——故「内容检测 + 动态注入」既免疫 SPA、又可按需，无需再全站常驻；首载页是首页也不怕（`theme:content-replaced` 会对换页后的新内容重检测、懒加载 vendor）。
- **loader 内联模板转义坑**：资源路径勿用 `jsonify` 输出后包在双引号（`var JS = {{ ... | jsonify }};`）——html/template 的 JS 上下文会把双引号转义为 `\"`（产物 `var JS = "\/js\/x.js"` 变量值含字面引号，动态注入 404）。应写 `var JS = '{{ $p | safeJS }}'` 单引号字面量 + `safeJS`；JS 上下文仅把斜杠转义为 `\/`，运行时等价。

### 7.10 favicon 与 OG 分享图（head/meta）
- **favicon 走 Hugo Pipes**：`assets/images/favicon.png` 经 `resources.Get` 输出 `rel=icon` / `apple-touch-icon`，不硬编码静态路径。
- **OG 图三级兜底**：页面 bundle `og.*`（`.Permalink`）> `params.meta.ogImage`（`absURL`）> `assets/images/favicon.png`；配置中的字符串 URL 须保证文件真实存在，否则分享图 404。
- **og:locale** 用 `LanguageCode | replaceRE "-" "_"`（BCP47 转 OG 下划线格式），`og:locale:alternate` 遍历 `site.Sites` 逐语言输出；`twitter:card` 有图 `summary_large_image`、无图降级 `summary`。
- **JSON-LD 日期一律 ISO 8601**（`2006-01-02T15:04:05Z07:00`），勿用 `2006-01-02`；Article 补 `dateModified / mainEntityOfPage / articleSection / image / publisher.logo`。

### 7.11 短页分页「回拉上一页」失效（infinite.js）
- **根因**：短页——列表不足一屏（如首页每页 3 条 `site.RegularPages`、桌面宽屏排不满），页面无滚动范围，`atTail()` 恒真。此时顶部哨兵 IO、`prevArmed` 自动触发、非尾部分支（`!atTail()` 内）全部失效，回拉上一页**只能靠显式手势兜底**。
- **修复必须 touch 与 wheel「双分支对齐」**，缺一即表现为「移动端正常 / 桌面端（触控板滚轮）失效」：
  - touch 尾部：`dy < 0 && scrollY <= TOP_TRIGGER_ZONE` → `requestPrev()`
  - wheel 尾部：`delta < 0 && scrollY <= TOP_TRIGGER_ZONE && overscroll <= 0` → `requestPrev()`（多判 `overscroll <= 0`：有空白区时仍走下方软回退收起，互不干扰）
- **短页场景下手势方向是唯一可用信号**：反向（回内容上方）= 上一页，正向 = 下一页，严格按方向分流，避免误触发。
- **requestPrev 受三重守卫，放心复用**：`loading/prevFinished` 并发锁（一次一页在途）；方向互斥冷窗 `DIRECTION_LOCK_MS`（确认加载下一页后的短暂窗口内忽略上一页请求，杜绝「上滑加载下一页期间连带触发上一页」）；手势防抖冷却（同一轮方向事件只生效一次）。
- wheel 分支的 `requestPrev` 前不加 `preventDefault()`，因为短页无原生滚动可拦，直接放行即可。

### 7.12 第三方评论系统接入：挂载点 + 常驻注入（comments 模块范式）
- 与 §7.9、§7.8 同规律：**`<script>` 不得直写 swup 容器内**（`#main-content`，文章页评论区即在此换页替换范围内）；换页 innerHTML 注入的脚本不执行。
- 正确结构：
  - `_partials/features/comments.html`（容器内）：只输出 `<div id="comments">` + `data-comments-*` 配置（provider 及各方案参数）；`custom` provider 例外（无第三方脚本时可直接渲染页面前件 `commentsHtml`）。
  - `assets/js/features/comments.js`（主 bundle 常驻）：运行时 `appendChild` 注入第三方客户端——**runtime append 的 `<script>` 会正常执行**（区别于服务端渲染进 innerHTML）；首载与 `theme:content-replaced` 后重挂（注册进 `features/index.js` 的 `loadModule`/`MODULE_KEYS`/`rewire`，与 share 一致）。
- **换页重挂须处理各方案生命周期**：swup 每次换页容器是全新 DOM，旧实例的全局监听/回调仍在——
  - disqus：脚本只注入一次，此后 `window.DISQUS.reset({reload:true, config})`（config 为函数，内 `this.page.url/identifier` 取当前 URL，勿缓存旧页）；
  - utterances / giscus：client.js 幂等，直接在**新容器内**重 append 即可（giscus 需完整 `data-*` 属性组，`data-mapping` 恒为 `specific`，`data-term` 视 `i18nCommentShare` 而定，见下）；
  - twikoo：先 `twikoo.destroy(elId)` 再 `twikoo.init({envId, el})`，CDN 脚本全局去重加载（Set 缓存）；
  - waline：先销毁旧实例（`instance.destroy()`）并清空容器，再 `Waline.init({el, serverURL, lang})`。
- **配置集中** `[params.comments]`，provider 值与注释文法同步维护；功能开关走 `[params.features].comments`（`features-enabled.html` 自动带出到 `data-features`）。
- **giscus 语言必须归一化**：Hugo 语言键（`zh-hans/zh-hant`）不是 giscus 白名单标签（仅 `zh-CN/zh-TW` 等 BCP47 大驼峰），直接透传会生成 `giscus.app/zh-hans/widget` 无效 src → iframe 空白。注入前映射 `zh-hans→zh-CN`、`zh-hant→zh-TW`，其余语言照传；**不要**为此改动站点全局 `languageCode`/`<html lang>`。
- **多语言评论分立/合并（`i18nCommentShare`，评论系统公共参数；当前仅 giscus 已实现，其余留日后实现）**：Hugo 各语言 URL 仅差语言前缀，直接让 giscus 按 URL/pathname 建讨论时，GitHub 搜索的「包含式」模糊匹配会让语言间串台 → **`data-mapping` 恒为 `specific`**，讨论定位交给自定义 `data-term`：
  - `"off"`（分立，默认）→ `data-term` = `<语言键>-<去语言前缀的路径>`（如 `/zh-hans/p`→`zh-hans-p、/en/p`→`en-p`）——语言标识内嵌 term，各语言讨论互不相同、互不串台；
  - `"on"`（合并）→ `data-term` = 去语言前缀的路径（`p`）——各语言版本运算结果一致 → 共享同一讨论。
  - 语言前缀**直接取自页面** `document.documentElement.lang`（本主题 `<html lang>` 即语言键；`defaultContentLanguageInSubdir=false` 时默认语言页无前缀，其余语言 URL 前缀即语言键），**不再经挂载点传语言信息**。约束：站点不得设置与语言键不一致的 `languageCode`（否则 `<html lang>` ≠ URL 前缀，去前缀运算失效）。
  - giscus 白名单语言是独立的最小关注点：`zh-hans→zh-CN` 等转换只在 data-lang 注入处本地做（见下条），不混入 term 计算。
  - **两态不可在已产生讨论后切换配置**：合并态 term（`p`）会被「包含式」搜索匹配到分立态 term（`zh-hans-p`）的历史讨论标题，切换会造成讨论错挂。
- **giscus 默认 `data-loading="lazy"` 依赖交叉观察器**，超长文章评论区在页面底部时观察不触发会长期空白；显式 `data-loading="eager"` 立即建 iframe。`data-input-position="top"` 让输入框置顶（仿 utterances 习惯）。

### 7.13 无限滚动实例存活断言（isLive / isConnected 守卫，infinite.js）
- **bug 现象**：文章页（无分页控件）滑到底部继续上滑，出现「上滑看更多」提示、地址栏被替换成首页分页地址并随上滑递增（`/page/2/ ...`）——残留的列表页实例在没有分页上下文的页面里继续工作。
- **根因**：列表页实例的全局 `wheel/touchmove/scroll` 监听与 `history.replaceState` 改写只依据**模块状态字段非空**判断，未校验所引用元素**是否仍在当前文档**；SPA 换页后旧引用已离树（residual），任何校验不充分的入口都会继续消费它。
- **正确范式：单一存活断言兜底一切入口**。`isLive()` 检查 `state.pagination` 与 `state.grid` 均存在**且 `.isConnected`**；不活则就地 `destroy()` 并返回 false。
  - 手势/滚动/异步入口统一先过断言：`onWheel / onTouchMove / scrollListener / checkScroll / requestPrev / loadNext / loadPrev`；
  - `syncUrlFromCurrent()`（改写地址栏的唯一出口）必须额外断言 `p.isConnected`——**离树引用的分支一律不得 `replaceState`**；
  - `loadNext/loadPrev` 在 `await fetchPage` **返回后再次断言**（防 fetch 在途时 SPA 换页，把内容拼进已离树容器）；`finally` 收尾同样断言，丢弃已换页场景的收尾动作；
  - `appendPage/prependPage` 检查目标容器/哨兵 `.isConnected`；
  - `init()` 的「非列表页」提前返回分支调用 `destroy()` 统一清理（杜绝任何残留监听的空窗）。
- **原则**：SPA 下「元素在不在文档里」比「模块状态字段是否为空」更接近真相；地址栏改写这类有全局副作用的动作必须锚定到仍在文档中的 DOM 引用。

### 7.14 数字开头锚点 id 的选择器陷阱 + 功能链中断（toc.js）
- **bug 现象**：文章只要存在「数字开头」标题（`## 1. xxx`、`## +1 xxx`、`## =1 xxx` 等），评论区整段不显示；非数字开头标题（`## 日常 xxx`、`## +a1 xxx`、`##1`（非标题））则正常。触发与文章长短/文件夹无关，中英文同现。
- **根因双层**：
  1. Hugo goldmark 为 `## 1. Why...` 生成 `<h2 id="1-why-use-feature-branches">`——**id 以数字开头**；
  2. toc.js 校验目录链接对应标题时用 `$(\`#${id}\`, content)`（`querySelector`）——**`#1-...` 不是合法 CSS 选择器**，首个此类 id 即抛 `DOMException`；而 `rewire()`（features/index.js）**无 try/catch 串行 await**，toc 排在 comments/search/infinite 之前，一崩整链中断 → 「评论不显示」。
- **修复**：存在性过滤改用 `document.getElementById(id)`（对数字开头 id 合法、无选择器解析），`onScroll` 本就该 API，不受影响。
- **范式**：凡 id 来自第三方/用户内容，**禁止拼接进 `querySelector`/`$`**；要么 `getElementById`，要么 `CSS.escape(id)` 后再拼选择器。features 链上「耗一次渲染的模块（toc）可直接影响后续评论/搜索」——关键链路节点需保证不抛。

### 7.15 代码块双层标题栏（render-codeblock + highlight 嵌套 wrapper）
- **现象**：相同代码块出现两行标题栏（如 Python 代码块第一行「Python + Copy」、第二行「Code + Copy」）。
- **根因**：`layouts/_markup/render-codeblock.html` 外层包 `<div class="highlight" data-lang>`，而 Hugo `highlight` 函数输出自带**内层** `<div class="highlight"><pre>`（嵌套）；`code-copy.js` 对每个 `.highlight` 容器独立注入标题栏 → 两层两标题。
- **实测**：`highlight` 传 `(dict "wrapper" false)` 在 Hugo v0.168 **无效**（依然输出内层 div），不要依赖该参数。
- **解法（最终定型：标题栏服务端直出 + 占流布局 + JS 只挂按钮）**：
  1. 模板：`render-codeblock.html` **服务端直出** `.codeblock-head`（内含 `.codeblock-lang` 语言标签），高亮外层带 `data-lang`；
  2. JS：`code-copy.js` 只在 `.codeblock-head` 中**追加 Copy 按钮**（head 缺失才兜底补建完整标题栏）；跳过判据为「**无 `data-lang` 且嵌套**在内层（`!block.hasAttribute('data-lang') && block.parentElement && block.parentElement.closest('.highlight')`）」——带 `data-lang` 的外层永不跳过，杜绝「所有容器被误跳导致标题整体消失」；内层 Chroma wrapper 无 `data-lang` 恒定被跳，永不双标题；
  3. CSS：`.codeblock-head` **必须占普通文档流**（外层第一个子元素，`display:flex` 一行）——**勿用 `position:absolute; top:0`**：absolute 会被后绘制的内层 `.highlight`（同样 positioned）压住，标题栏整体被代码区盖住形同「消失」（删除 public/重启 server 后依旧，属层叠问题而非缓存）；占流后**无需**再给 pre 预留 `padding-top`。`.highlight > .highlight` 清零内层外壳（margin/border/radius/background/overflow）防边框重影。
- 教训：① 标题栏这类核心 UI 勿完全依赖 JS 注入——语言标签服务端直出保证「最差也有标题行」；② 绝对定位元素须防范「同层 positioned 兄弟后绘制压盖」，位置可由普通流天然保证时优先占流，少用 absolute 叠层。

### 7.16 文章级 author 覆盖站点 author（page / card / meta 三处一致）
- **需求**：文章 front matter 设 `author` 时，覆盖站点全局作者，显示在详情页作者行、首页/列表卡片、SEO（`<meta name="author">` + JSON-LD `author`）。
- **读取顺序（三处 partial 同一套逻辑）**：优先 `.Params.author`（`reflect.IsMap` 时为 `contains .name`；否则当作字符串）；回退 `site.Params.author | default dict，.name`；再回退 `site.Title`。
  ```go
  {{- $author := site.Params.author | default dict }}
  {{- $siteAuthorName := $author.name | default site.Title }}
  {{- $pageAuthor := .Params.author }}
  {{- $authorName := $siteAuthorName }}
  {{- if reflect.IsMap $pageAuthor }}{{ $authorName = $pageAuthor.name | default $siteAuthorName }}{{ else if $pageAuthor }}{{ $authorName = $pageAuthor }}{{ end }}
  ```
- **改动必须同步三处**：`_partials/page/page-xhs.html`（详情页作者行）、`_partials/cards/card-xhs.html`（卡片作者行，头像取 `substr $authorName 0 1`）、`_partials/head/meta.html`（meta/JSON-LD），否则显示与 SEO 不一致。
- **已知既有瑕疵（勿手滑全站修订）**：Hugo v0.168 的 `jsonify` 会把字符串值多包一层引号（JSON-LD 全部字符串如 `headline/url/author` 均现 `"\"xx\""`），属全站既有行为、与本 author 覆盖无关。

### 7.17 左侧主导航 swup 常驻：容器外渲染 + body 类同步 + active 重算
- **需求**：首页 → Section 页 SPA 切换时，顶部导航不重载但左侧导航整块重绘（闪烁/抽屉复位）。目标：左侧主导航如 header 一样常驻 DOM。
- **结构（baseof 根级接侧栏）**：主 sidebar 从各风格布局 partial（`home-xhs`/`section-xhs`）上移到 **baseof 容器外**、`<main id="main-content">` 之前渲染；分配独立 id `xhs-sidenav-main`，与文章页窄屏抽屉 `#xhs-sidenav`（容器内、按页重建）互不冲突。全站渲染保证 SPA 从文章页切回列表页时 DOM 已在。桌面 grid 双列：侧栏 fixed 后列表主体显式 `grid-column:2` 留出第 1 列占位（预先存在，移出后恰好成立）。
- **显隐 = 服务端直出 + 换页同步双保险**：`<body>` 服务端按 `.IsPage` 输出 `is-page`/`is-list`；SPA 换页 **body 不随容器替换**，需 JS 在 `theme:content-replaced` 后按新 `#main-content` 内容判定并刷新两个类。判定锚点用通用语义标签（文章页 `article`），不绑风格类名（与 §7.8 `has-article` 同思路）。CSS 规则 `body.is-page #xhs-sidenav-main { display:none }` 特异性须高于断点显隐与抽屉位移块。
- **active 高亮换页重算**：侧栏常驻 ⇒ 保留的是旧页渲染的 active，`theme:content-replaced` 后按 `location.pathname` 与各链接 `a.pathname`（去尾部斜杠）比对重算 `active` + `aria-current`，不依赖服务端 `is-menu-current`。
- **生命周期**：侧栏常驻监听不随容器重建——在 `features/index.js` 中**不进 rewire 列表**、initOnce 一次挂载；`cleanup` 对称移除监听。
- **抽屉契约保持不变**：窄屏抽屉由 `body.nav-drawer-open` + `.xhs-sidenav` 类驱动，常驻主导航与页内抽屉共用；汉堡 `aria-controls` 同时指向二者 id。

### 7.18 关于页（kind=page）复用 Section 布局，不搞专属模板
- **决策背景**：曾为避免文章页副作用而给 about 定制 `.xhs-copy` 容器，导致 about 与 Section 页文字位置（标题/正文边距、`xhs-layout` 起始位置）不一致，SPA 互切时文字跳变不和谐。结论：**关于页直接复用 Section 模板**，不新增专属样式，等有具体需求再单独定制。
- **实现**：`layouts/about/page.html` 渲染与 `section-xhs.html` 完全一致的 `.xhs-layout > section > .xhs-section-head（h1.xhs-section-title + .xhs-section-desc 放 .Content）`；**不输出** `<article>`（无目录/无文章头）、不渲染卡片网格、无评论区。
- **body 类直出 is-list**：about 是 kind=page 默认被 `baseof` 判为 `is-page`，会隐藏常驻主导航。故 baseof 中 body 类改为可被子模板覆盖的 `body-state` block（`layouts/about/page.html` 内 `define "body-state"` 输出 `is-list`），其余页面走默认 `if .IsPage` 分支，行为不变。双保险仍生效：服务端直出 `is-list` + JS `syncSidenav` 因容器内无 `<article>` 换页同步为 `is-list`。
- **只有真正的定制页（如品牌官网落地页）才值得专用模板**；纯内容页想与 Section 对齐时优先复用 Section 模板布局，避免复制 80% 结构再补 `data-pagefind-body` 等造成漂移。

### 7.19 文章页面包屑：partial 递归祖先链 + 截断（首页 > Section > … > 标题）
- **需求**：仅文章页左侧目录栏最上部（顶栏下方）显示面包屑，层级 `首页 > 一级 Section > 中间层级 > 文章标题`；中间层级（如 成语合集）可缺省；空间不足时中间层级优先省略。
- **祖先链收集（`_partials/page/breadcrumb-chain.html`）**：partial 无参自递归沿 `.Parent` 向上（首页 `.Parent` 为 nil 终止），返回 `[首页, …, 当前页]` 有序 slice。v0.168+ 支持 partial 内 `return` 返回拼装值：
  ```go
  {{- $result := slice }}
  {{- with .Parent }}{{ $result = partial "page/breadcrumb-chain.html" . }}{{ end }}
  {{- $result = $result | append . }}{{ return $result }}
  ```
- **⚠️ `.Parent` 链只含带 `_index.md` 的层级**：无 `_index.md` 的中间目录不构成 section，子页 `.Parent` 会越过它直连最近祖先 section——该目录名不会出现在面包屑中（实测 `coding/temp-feature/` 被跳过）；需要某层级入链 = 必须补 `_index.md`。
- **截断规则（2026-12-04 修订）**：无中间层级（链 ≤3 节点）时完整显示；**一旦存在中间层级（≥4 节点）即折叠为 `…`**——旧版「>4 才折叠」下 4 层中文链实测约 238px，已超 12rem 侧栏下限，长标题必挤占，故收紧为「≥4 即折叠」。折叠形态为 `首页 › Section… › 标题`：省略号是 **section 项内 `<span>`**（`aria-hidden` + `title="中间层级已省略"`），紧随第二层级文本——**无独立分隔符**（`li + li::before` 只在 li 之间生成，span 在 li 内不产生「›」），省一次分隔符宽度。当前项 `aria-current="page"`、品牌色加粗、文本外包 `<span>`。
- **首页禁缩（2026-12-04 二次修订）**：`首页` 在长标题下会被压成「首…」。⚠️ **禁缩对象必须是 `li`（ol 的直接 flex item），而非其内层 `a`**——首次修复只禁了内层 `a`，但 `li` 仍以 `flex: 0 1 auto` + `min-width: 0` 被 ol 压窄，`li { overflow: hidden }` 直接把「首页」裁成「首」，内层禁缩完全无效（实测反馈确认）。正确写法：`.xhs-breadcrumb li:first-child { flex: 0 0 auto; min-width: max-content }`（`min-width: max-content` 让该项下限为内容宽，配合 `flex-shrink:0` 彻底不缩）；「…」span 亦 `flex: 0 0 auto`。其余可缩写项（Section、当前标题）各自 ellipsis 按优先级收缩，`flex:1 1 auto` 的当前项会先行吸收全部负空间。
- **⚠️ flex li 中长文本不自动省略，会压住相邻分隔符（实测「分隔符与导航文字重叠」根因）**：`li` 是 flex 容器，裸文本/`a` 是匿名/显式 flex item，其 `min-width:auto` 不缩、`li` 无 `overflow` 时文本越界压到下一个 `::before`。修正：每项 `a` 与当前项 `<span>` 各自 `min-width:0` + `overflow:hidden` + `text-overflow:ellipsis` + `white-space:nowrap` 独立省略，`li { overflow:hidden }` 兜底；分隔符 `::before` 加 `flex:0 0 auto` 固定盒位。
- **长标题方案取舍**：采纳用户「中间层级省略」；「固定显示两字+…」过于激进不采（CSS 逐项省略按可用宽度自动保留字符数）；「hover 跑马灯」需 JS、悬停位移破坏可预测性，暂不实现——完整文本统一走原生 `title` 悬浮提示，后续要跑马灯再单独加。
- **一处注入、双形态覆盖**：面包屑 partial 放 `page-sidebar-xhs.html` **最顶部**——桌面 `.xhs-toc` 与窄屏汉堡抽屉 `#xhs-sidenav-page` 共用该 partial，不重复代码；且仅文章页布局 `page-xhs.html` 调用它，其他页面天然无面包屑。
- **分隔符**：伪元素 `li + li::before { content: "›" }`，色用 **`--color-muted`**（#9aa5b1）——`--color-line`（#e4e7eb）近背景色不可见、`--color-fg-soft`（#52606d）与链接同色难区分，故取其中间档；不占 DOM 文本、无需 i18n；全链文本复用 `--text-sm`/`--color-fg-soft`/`--color-brand`，不新增独立令牌。

### 7.20 目录折叠 + 双 TOC 高亮滚动（toc.js 2026-12-04 迭代）
- **需求三类**：① 目录父级标题左侧折叠箭头（**默认全部折叠**、点击展开、标题栏可批量折叠/展开）；② 桌面左栏与窄屏汉堡抽屉**两处**目录都随滚动高亮；③ 高亮后目录**自身**滚动到对应位置（点击/滚动文章时目录跟随）。
- **折叠不注册表**：不可改 Hugo 原生 `.TableOfContents` 输出（服务端无状态），采用**运行时注入**——`installToggles()` 遍历 `.toc` 内每个含 `:scope > ul` 的 `li`，`insertBefore` 注入 `<button class="toc-toggle" aria-expanded="false">`（**默认全部折叠**，仅一级目录可见；幂等守卫重复注入）。折叠状态纯 CSS 驱动：`.toc-toggle[aria-expanded="false"] ~ ul { display:none }`（通用兄弟选择器，`button ~ ul` 无需改 DOM 结构）；箭头用 `button::before` 的 CSS 三角（`border-left` 色块 + 上下透明边框），`[aria-expanded="false"]` 旋转 90°。`aria-label` 按 `document.documentElement.lang` 前缀 `zh` 输出「折叠/展开子标题」双语。
- **全部折叠/展开按钮（2026-12-04 新增）**：`.toc__title` 末尾静态放置 `<button class="toc-expand-all">`（i18n 键 `tocExpandAll`/`tocCollapseAll`，5 语言齐备）。行为：点击时取 `aria-expanded` 反相后对**每个** `.toc-toggle` 批量设置状态（`aria-expanded` 语义即「当前是否全部展开」，展开则折叠全部、否则展开全部）；任一单个折叠按钮被点后 `syncAllToggleState()` 重算「是否全部展开」同步标题按钮状态。按钮无子级时（`.toc-toggle` 数量为 0）直接 `hidden` 隐藏，多份 `.toc`（桌面左栏/窄屏抽屉）各自独立，`dataset.bound` 防重复绑定。
- **布局避让（统一箭头槽，2026-12-04 修订）**：`div.toc li { position:relative }` 供按钮绝对定位（按钮**只占父项一行行盒**——`height: calc(var(--text-sm)*var(--leading-normal) + var(--space-1)*2)`，**禁止 `top:0;bottom:0` 拉伸**，否则按钮铺满含子目录的整个 li，折叠/展开时 li 高变化、flex 居中箭头上下跳动）。**箭头槽是所有 `.toc a` 的统一 `padding-left: calc(var(--space-2) + 1em)`（约 22px）**——不区分是否有子级，保证同层级项（有无箭头）文字起点一致、绝无错位；层级感**单独**由子 `ul` 的 `space-4` 缩进承担（父 22px / 子 38px，差 16px）。⚠️ 不可退回「只给 `li.has-children > a` 加 padding」方案：那会造成 ① 父项被箭头槽顶到子项右侧、父子近乎同线；② 无箭头同层级项与有箭头项两侧错位——两个视觉缺陷（2026-12-04 实测坑）。箭头 `opacity:0.55` 半透明弱化装饰，hover 转品牌色并恢复不透明（`opacity:1`）。
- **双 TOC 遍历范式**：文章页由 `page-sidebar-xhs.html` 输出**两份** `.toc`（桌面 `.xhs-toc` / 窄屏 `#xhs-sidenav.xhs-sidenav-page`），用 `$$('.toc', scope)` 枚举，`links` 跨全部实例合并；`getElementById` 去重收集锚点 id。**不再绑定首个 `.toc`**（早前 §7.8 附近记载的「TOC 只绑首个 .toc」已过时）。
- **目录容器自滚动**：高亮切换时 `revealInContainer(link)`，滚动目标改为 `(link.closest('.xhs-toc') && link.closest('.toc')) || link.closest('.xhs-sidenav, .toc--sticky')`——桌面左栏滚列表区 `.toc`（头部框体固定后唯一滚动区，见 §7.21），抽屉 `.xhs-sidenav` / `.toc--sticky` 仍滚各自容器（若仍滚 `overflow:hidden` 的 `.xhs-toc` 会静默失效）。把高亮项顶部对齐到可视区**头部留空**——`target = sc.scrollTop + (l.top - r.top) - Math.min(r.height*0.2, 32)`，`scrollTop = clamp(0, target, scrollHeight - r.height)`。**不做「越界才拉回底部」**（旧策略会让高亮项沉到容器底、视觉上「正文标题在顶端→目录高亮在底端」错配）。⚠️ 隐藏容器（`display:none`）的 rect 全 0，须先 `if (!r.height || !r.width) return` 守卫；同一逻辑对桌面左栏与窄屏抽屉（`.xhs-sidenav`）同时生效。
- **滚动自动展开折叠祖先（2026-12-04 新增）**：与「默认全部折叠」配套——若高亮目标项被折叠祖先隐藏（`display:none` 下链接无高度、`revealInContainer` 本就不会生效），`setActive()` 内先调 `expandAncestors(link)` 沿 `li` 祖先链向上（`li.parentElement?.closest('li')` 跨中间 `ul` 逐级找父项）把每个带 `.toc-toggle` 且未展开的父项 `setToggleState(toggle, true)`，再 `syncAllToggleState` 同步标题栏「全部折叠/展开」状态，最后 `revealInContainer` 定位。幂等（已展开跳过），双向兼容——自动展开只负责「当前路径可见」，**不自动收回**，避免覆盖用户手动折叠意图；首屏 `onScroll()` 亦生效。
- **sticky 目录底部让位固定页脚（2026-12-04 修订）**：xhs 风格页脚是 `position:fixed; bottom:0`（`--footer-h`=3.75rem），若目录容器 `max-height` 只算到视口底，则容器下半部被页脚**物理遮挡**、高亮项滚到那看不见。修复：`.xhs-toc` / `.toc--sticky` 的 `max-height` 额外减去 `var(--footer-h, 0rem)` + `var(--space-2)` 让位。
- **与平滑滚动无冲突**：折叠按钮是 `<button>` 非 `a[href^="#"]`，天然不命中 `smooth-scroll.js` 锚点委托；点击折叠仅 CSS 显隐、不产生 scroll 事件干扰 window scrollspy。
- **约定**：箭头用 `button` 而非 `a`（避免与锚点委托/URL hash 冲突），可键盘聚焦、`aria-expanded` 语义完善。

### 7.21 滚动容器固定头部框体：头条脱离滚动流，折叠/跟随滚动不再位移（xhs 目录栏 2026-12-04）
- **需求两类根因同源**：① 目录随读滚动时面包屑被「滚出栏顶」，视觉上像被顶栏下方一整行不可见区域盖住；② 点「全部折叠」时面包屑**跳跃式重现**，视觉紊乱。
- **根因**：左栏 `.xhs-toc` 是唯一滚动视口（`overflow-y:auto` + `max-height`），面包屑 + 目录标题 + 列表全躺在**同一份滚动内容**里——阅读跟随滚动把整栏内容上滚、头条滚出栏顶；全部折叠使内容高度骤减触发 **scrollTop 钳制**、头条跳回视口。所谓「不可见遮挡带」**不是 DOM 元素**：顶栏毛玻璃（`backdrop-filter:blur(8px)` + 86% 背景不透明度）在顶栏下沿形成渐变区 + `main` 顶部 `--space-8` 内边距构成空带，叠加「头条被滚出栏顶」后呈现为「被一栏不可见的东西盖住」。
- **解法（用户选定的方案3，纯 CSS、无模板变更）**：**头部框体 = 面包屑 + 目录标题（含全部折叠）固定不动，列表区独立滚动**——
  1. `.xhs-toc { display:flex; flex-direction:column; overflow:hidden }`——自身不再是滚动容器；
  2. `.xhs-toc .xhs-breadcrumb { flex:0 0 auto }` 与 `.xhs-toc .xhs-page-tags { flex:0 0 auto }`——**弹性钉头**（不缩放）；
  3. `.xhs-toc .toc { flex:1 1 auto; min-height:0; overflow-y:auto; overscroll-behavior:contain }`——**唯一滚动区**；⚠️ `min-height:0` 是 flex 子项得以溢出滚动的关键前提（缺省等于 `.toc` 最少撑到内容高，整栏超 `max-height` 被裁）；
  4. `.xhs-toc .toc__title { position:sticky; top:0; z-index:1; background:var(--color-canvas); margin-bottom:0; padding-bottom:var(--space-2) }`——标题连同全部折叠按钮 sticky 钉在列表区顶，`margin→padding` 转内衬让底色铺满原间隙，列表项滚过时不透字。
- **⚠️ 不可用「多个兄弟各自 sticky」组装框体**：两个相邻 sticky 兄弟同 `top:0` 滚动后会互相叠压（sticky 不感知兄弟碰撞）。正确范式 = **滚动容器内的单个 sticky（标题）+ 滚动容器外的非滚动 flex 钉头（面包屑）** 分层合成。
- **JS 同步**：`revealInContainer` 滚动目标随之改为「桌面滚 `.toc` 列表区、抽屉/`.toc--sticky` 滚各自容器」（见 §7.20）。
- **收窄顶带 + 消除栏体位移**：`.xhs-article { margin-top: calc(-1*var(--space-4)) }` 把栏体从 `main` 顶部内边距（`--space-8`=2rem）上收 1rem → 面包屑距顶栏缩至 1rem；此时栏体**静态位恰好等于 sticky 钉位**（`navbar + 1rem`），栏体自始至终零垂直位移——“目录随滚上移”与“面包屑被盖”一并消除。
- **⚠️ 热区左延伸必须随滚动容器下沉（2026-12-04 派生回归实测）**：折叠箭头「左方热区」按钮按 `--toc-edge` 向左越界伸进容器左内边距（`left:-edge; width:槽+edge; padding-left:edge`）。方案③把滚动容器从 `.xhs-toc` 下沉到 `div.toc` 后，**overflow 裁剪边界随之左移**——越界段滑出 `.toc` 内容盒被裁掉，悬停/点击统统失效（箭头本体仍在盒内照常工作，症状表现为「只有箭头左方大片留白无反应」）。修复：`.xhs-toc .toc` 也加 `margin-left: calc(-1*var(--toc-edge)); padding-left: var(--toc-edge)`，让留白落入 `.toc` 自身 **padding 盒**（overflow 裁剪区 = padding 盒，padding 内不裁、可命中）；同时 `.xhs-toc` 原有的负边距/回补**必须保留**——它负责把 `.toc` 左移的盒吸收进自己的 padding（裁剪边界），否则 `.xhs-toc` 的 `overflow:hidden` 会裁在更右处、整段又失效。**通则**：凡「按钮/装饰按某个距容器左缘的变量向左越界」时，越界量必须落进**最近的可裁剪祖先**（滚动容器）的 padding 盒；滚动容器一旦下沉/替换，该「负 margin + 等量 padding 回补」必须同步下移，否则静默回归。
- **同构收敛范式（2026-12-04 同日后化简：双容器→通用类）**：桌面左栏与窄屏抽屉的固定头部框体本同构，此前两侧用各自专属选择器（`.xhs-toc .toc` / `.xhs-sidenav` 等）各写一份，形成两套对立维护。**收敛为通用框体类是更稳的范式**——
  1. 容器：两侧 `<aside>` 同挂 `toc-frame` 通用类，`.toc-frame { display:flex; flex-direction:column; overflow:hidden }`（容器自身不滚动）；
  2. 唯一滚动区：`.toc-frame-scroll { flex:1 1 auto; min-height:0; overflow-y:auto; overscroll-behavior:contain; margin-left:calc(-1*var(--toc-edge)); padding-left:var(--toc-edge) }`——**热区「负 margin+padding 回补」手法建立在滚动区自身**（通则上一条的落位点直接在此），标签**回归滚动区末尾一体滚动**、不再 `flex:0 0 auto` 钉底（钉底+钉头双重挤压可用高度）；
  3. 钉头：`.toc-frame .xhs-breadcrumb { flex:0 0 auto }`；`.toc-frame-scroll .toc__title { position:sticky; top:0; z-index:1; background:var(--toc-frame-surface, var(--color-canvas)) }`——**浮层语境须把背景色抽成变量**（`.xhs-sidenav { --toc-frame-surface: var(--color-surface) }`），否则抽屉浮层里 sticky 标题仍透底；
  4. JS 滚动目标随同构收敛为一行 `link.closest('.toc-frame-scroll, .toc--sticky')`——两侧不再需要区分选择器分支；
  5. 两容器仍保留差异的部分只有**定位/尺寸/边距**与**变量赋值**（`--toc-edge`、`--toc-frame-surface`）。**通则**：同一布局范式出现在两处以上时，先抽通用类收敛规则，再按「差异 = 变量赋值 + 定位」分配特例，避免双份选择器各自漂移。

### 7.22 通用共享类的 display 不得反噬状态规则：特异性分区、媒体块内各自接管（xhs 目录栏 2026-12-04）
- **事故**：同构收敛时给双侧共用容器挂 `toc-frame` 通用类并加了 `.toc-frame{display:flex}`。此规则（0-1-0）在文件内**晚于**桌面端隐藏抽屉的 `.xhs-sidenav-page{display:none}`（0-1-0）——CSS 同特异性按出现顺序取末者，桌面端抽屉被强制 `display:flex`，与固定同位的桌面左栏目录**重叠成两份**。
- **根因分三层**：① 通用类一旦声明 `display`，就成了「全局状态股」，会被套用到它原本不该出现的语境；② 「隐藏（如 display:none）」通常是**先于**通用类定义的旧规则，通用类晚到即反噬；③ 媒体查询**不参与特异性比拼**——媒体块里的 `display:block` 若特异性不占优，压不过通用类的 `display:flex`。
- **解法（特异性分区 + 状态各自接管，避免依赖源序赛跑）**：
  1. 桌面隐藏规则提特异：`.xhs-sidenav.xhs-sidenav-page{display:none}`（0-2-0）——直接压过通用 `.toc-frame`（0-1-0），不再赌「我在后面」；
  2. 窄屏显示规则在媒体块内**补一条同特异（0-2-0）、位置更晚**的 `.xhs-sidenav.xhs-sidenav-page{display:flex}`——否则上一步的 0-2-0 隐藏会连窄屏一起误杀（0-1-0 的 `.xhs-sidenav{display:block}` 打不过 0-2-0）；
  3. 除非必要，**.toc-frame 这类共享类只声明布局结构**（`flex-direction`/`overflow`/`gap`），把「何时显示」留给各语境自己的类 + 媒体块防区——共享类管结构、状态类管显隐。
- **校验清单**：给通用类加 `display` 前，先全局搜一遍 `.同类` 现有 `display:none/block/flex` 声明与媒体断点，逐一核对特异性（class 数）与文件先后序；改完构建产物抽查级联行序（隐藏规则 → 媒体接管 → 通用规则，且前者特异性 ≥ 后者）。

### 7.23 共享组件防基类泄漏（面包屑 2026-12-04）：基类组合属性随级联泄漏 → 收敛在共享组件规则
- **症状（两侧不一致）**：同一面包屑 partial 渲染在桌面左栏与窄屏抽屉两份容器里，抽屉内分隔符 `›` 两侧空隙明显大于左栏——抽屉基类 `.xhs-sidenav a` 的 `display:flex; gap:0.6rem; padding:0.5rem 0.75rem; border-radius` 等组合属性随**级联**进入共享组件 `<a>`；左栏不在抽屉容器里不受影响，两侧间距就此分裂。
- **修复（收敛在共享组件规则，不在各语境补丁）**：在共享规则 `.xhs-breadcrumb a` 内**一次性归零** `padding:0; gap:0; border-radius:0`（其 `display:block` 已令 `gap` 天然失效，仍显式归零更稳）——一处改、两侧生效。
- **通则（泄漏归零收敛在共享规则）**：同一组件渲染进多个容器语境时，**容器基类的组合属性（padding/gap/border-radius/background）与状态性外观（`:hover`/`:active`/`:focus` 的背景阴影）都是泄漏源**，造成「容器内 — 容器外」表现分裂。诊断：对比两侧语境渲染差，把差值定位到基类属性集（该例 `.xhs-sidenav a`）；修复必须落在**共享组件规则**（归零或显式给值，悬停取舍见 §7.24），不得在两侧各自写覆盖（漂移源）；与 §7.21「同构收敛」同一思路——差异归集到公共层解决。
- **顺带约定**：归零注释直接写在对应声明上方，说明「防什么泄漏」，便于后续不再误删。
- **面包屑 min-width（省略/保底）最终形态见 §7.24**：省略项无下限会被裁成 1 字符、数值标尺感知不了内容文种，最终改「max-content 词宽自为下限」。

### 7.24 面包屑省略项最小宽度收敛 + 悬停态统一（2026-12-04 十一轮收敛）

- **最终形态（当前落盘）**：`.xhs-breadcrumb` 各链项宽度策略收敛为「默认零下限 + 两处 max-content 禁缩 + 压缩单体化」——① 默认 `li/a/span` 全部 `min-width: 0`（按内容自然宽，不撑洞）；② 仅两处禁缩（`flex: 0 0 auto; min-width: max-content`）：首页 `li:first-child`、第二级 `li:first-child + li`（非折叠链中间项与折叠链 `.xhs-breadcrumb-section` 同为链第 2 个 li，两形态一次覆盖，不分支判断），第二级另加 `max-width: 100%` 兜底极长词；③ 压缩全部由唯一可缩项——当前项标题 `.xhs-breadcrumb-current { flex: 1 1 auto; min-width: 0 }` 承担；④ 文种分区只保留给折叠形态当前项 span（`li.xhs-breadcrumb-section + li.xhs-breadcrumb-current span`）：默认 `5ch`、`:lang(zh)/:lang(ja)` `2em`、`:lang(ko)` `1em`。
- **通则一（max-content 语法边界）**：`min-width/max-width` 用 `max-content` 时只能作**直接关键字值**，绝不能作 `min()/max()/clamp()` 入参（`min()` 只接受数值/长度/百分比）——含关键字的整条声明被浏览器静默丢弃、全部保底失效（曾致「间距正常」只是失效假象）。
- **通则二（混排场景不设数值保底）**：同一容器可能同时出现多种文种的词时，固定数值标尺感知不了内容文种（中文页拉丁词 `Coding` 被 `2em` 截成两字母、英文短词 `Posts` 被 `5ch` 撑出词后空洞）——改用 `min-width: max-content` 让**内容宽度自为下限**（短词无洞、长词不截、无限长词靠 `max-width: 100%` 兜底回省略态），前提是做成**不可压缩项**（`flex: 0 0 auto`）并把可压缩性**单体化给唯一容积项**。
- **通则三（ch 全角陷阱）**：`1ch` = 当前字体数字「0」的字形宽——CJK 中 `1ch = 1em`（全角），西文约 `0.5em`；涉 CJK 的 ch 宽度要折算成 `em`，且同一规则段内**所有** ch 尺寸（含 `li` 粗底线等隐藏项）要逐条审查。
- **通则四（保底 ≤ 最短词）**：非用数值保底不可时（如折叠当前项），取值必须 **≤ 全语言 i18n 最短词宽**（枚举 `HugMedia/i18n/*.toml`，本项目最短为韩语「글」=1em），否则「min-width − 词宽 = 尾洞」、随词长变化造成同容器内间距时大时小——排查先分清「元素间距离（margin/gap，单源统一）」与「盒体响应（min-width 收缩，逐项各异）」两类来源。
- **悬停态统一（状态泄漏，体验优先）**：抽屉基类 `.xhs-sidenav a:hover` 的 `background: var(--brand-soft)` 随级联进入共享面包屑 `a`、左栏没有——统一取向**不做归零**（两侧都无反馈不佳），改在共享规则 `.xhs-breadcrumb a:hover` 内**显式声明同款高亮**（同特异性、位置更晚即覆盖两侧，一致且有反馈）。基类泄漏不止静态盒属性，状态性外观（`:hover`/`:active`/`:focus` 背景阴影）同样泄漏，见 §7.23。
- **已弃用（勿回退）**：① 全项统一数值下限 + 枚举最短词降封顶（2.2em→1.8em→1em 逐轮打地鼠，文种感知失效）；② `min(保底, max-content)` 数学折中（`max-content` 不能作 `min()` 入参，非法语法整条丢弃）；③ `:lang` 分区给链上所有 `li/a` 设数值保底（混排词宽不可预测，仍会截短/撑洞）。

### 7.25 文章页上下篇导航模块（prevnext · 2026-12-05）：双态布局 + 中央点击切换显隐

- **通用契约（固化到 swup.knowhow/Swup 常驻体系）**：新功能只要依赖「容器内 DOM 重建」就照常——本模块的固定定位箭头渲染在 `#main-content`（swup 容器）内，天然随换页重建；而交互逻辑（document 级 click 委托 + `body.chrome-hidden` 类驱动的 CSS 过渡）**不依赖容器内 DOM 存活**，属常驻模块，**只挂 `features/index.js` 的 `initOnce`、不进 `rewire`**（与侧栏/顶栏同一原则，见 §7.17）。
- **顺序语义（中文博客惯例）**：Hugo section 默认按日期**新→旧**排序（最新在前）；文首「上一篇」= **更早发布**（`.NextInSection`）、「下一篇」= **更晚发布**（`.PrevInSection`），左箭头归上一篇、右箭头归下一篇。勿被英文主题的 Newer/Older 标签带偏。
- **z-index 分配**：导航箭头取 **35**——高于页脚(30)/正文分层，低于顶栏(50)、抽屉遮罩(55)/抽屉(60)，底部偏移 `calc(var(--footer-h) + 1rem)` 让开固定页脚。
- **`body.chrome-hidden` 类契约（命名区别于 nav-drawer-open/search-open）**：`body.chrome-hidden` 表示「正文沉浸/无半点 UI」态——窄屏 `@media (max-width:768px)` 内三大件随类显隐：箭头 `opacity:0 + pointer-events:none`（防挡住中央区域再点击）、`header[data-floating-nav]`/`footer` 以 `transform: translateY(±100%)` 滑出视口（fixed 定位下 transform 可动画且不触发布局重排）。
- **点击域纪律（防误触微粒）**：命中 `a/button/[role=button]/input/select/textarea/label/header/footer/.page-prevnext__link/.xhs-sidenav` 不切换；`body.nav-drawer-open`/`body.search-open` 时交给抽屉/搜索自己的关闭逻辑；拖选文本中（`getSelection()` 非空）不切换——「点击正中区域」以元素命中判断而非坐标判断，天然覆盖「点箭头又收掉导航」的边界。
- **宽屏不做任何事**：宽屏箭头就是普通固定链接（position:fixed、z-index:35），不做显隐切换；`window.matchMedia('(max-width:768px)').matches` 守卫只在窄屏进逻辑。
- **i18n**：键 `prevNext / prevPost / nextPost`（上一篇/下一篇）五语齐备，末尾 fallback 中文默认值；`aria-label` 给「上一篇：标题」便于读屏。
- **宽屏定位以正文列而非视口为基准（同日修正）**：`position:fixed` 以视口为参照，页面居中布局下会跑到目录栏左端；对齐「正文内容列」须让间距可覆写——功能层用 `left: var(--page-prevnext-prev-left, 1.5rem)` / `right: var(--page-prevnext-next-right, 1.5rem)` 承载默认视口偏移；风格层用相邻兄弟选择器 `.xhs-article:has(.xhs-toc) + .page-prevnext .page-prevnext__prev`（无目录列则 `:not(:has(...))` + 同一条）覆写为「居中留白 `(100vw - min(100vw, --container-max))/2` + main 内距 `--space-6` + 左列 13rem + 列距 2rem（左）」/「仅居中留白 + 内距（右）」。窄屏 media 块内直接写 `left:0.5rem`（同特异性后出现覆盖 var() 引用，CSS 变量不影响窄屏钉位）。**通用经验：fixed 元素对齐居中列时，把「默认距视口」与「风格层覆写距正文」分离成变量，避免把风格布局常量写进功能层。**
- **窄屏点击切换限定文章页（同日修正）**：document 级委托对首页/Section 同样生效会制造死态（顶栏/页脚已隐藏、屏幕全是卡片无空白可点恢复）；以「本模块 DOM 是否在场」做守卫（`document.querySelector('.page-prevnext')` 存在才切换）即可，不必依赖 `body.is-page`（后者由 topbar 同步，模块间零耦合更稳）。**通用经验：document 级委托的「页面级」行为，用行为所属 DOM 会否在场作为隐式开关，最贴近模块自治边界。**
- **半透明统一为通用态（同日微调）**：宽窄两态胶囊/圆钮均半透明 `opacity: 0.55`，`hover` 恢复 `opacity: 1` 保证可读性；半透明声明放通用 `.page-prevnext__link`（单点来源），窄屏 media 块内不再重复，`body.chrome-hidden` 的 `opacity: 0` 随 specificity（含 body 前缀）天然压过通用值。

### 7.26 表格横向滚动（render-table hook · 2026-12-05）

- **命名必须是 `render-table.html`**（`layouts/_markup/` 下），写成 `table.html` 会被 Hugo 报 `unrecognized render hook template` 静默跳过（Hugo v0.14x+；当前 v0.168 实测可用）。
- **上下文无 `.Inner`/`.Table`**（与 codeblock/link hook 不同，`tables.tableContext` 是结构化数据）：可用 `.Attributes`（需 `markup.goldmark.parser.attribute.block=true`）、`.Ordinal`、`.Page`、`.PageInner`、`.Position`、`.THead`/`.TBody`（行的切片，行内再套单元格）。单元格方法 `.Text`（`template.HTML` 已含内联 HTML）、`.Alignment`（`left/center/right`）。因此必须**按 GFM 语义手动重建 `<table>`**：`range .THead`/`.TBody` 每行一个 `<tr>`、行内再 `range .` 输出 `<th>/<td>`。
- **滚动容器契约**：hook 输出 `<div class="table-scroll">` 包 `<table>`；基础层 `base/typography.css` 给 `.table-scroll` `overflow-x: auto` + `-webkit-overflow-scrolling: touch`（iOS 惯性）+ `overscroll-behavior-inline: contain`（防滚动链冒泡）。触屏手指原生拖动即可横向滑动，桌面 Shift+滚轮——**无需 JS 手势**。
- **不要强制 `white-space: nowrap`/负 margin 出血**：让能换行的表格自然换行、只对真过宽的表格滚动，避免窄屏小表格也出滚动条、破坏 main 内边距观感；`min-width: 100%` 保住不足一屏的表格仍占满容器。
- **通用经验**：Hugo 表格无 GFM 自带 wrapper、纯 CSS 无法给裸 `<table>` 造滚动容器；render hook 在源头包裹成本最低（服务端直出、swup 换页随容器重建、无需 JS/rewire、无闪烁）。

### 7.27 文章回顶部按钮（totop · 2026-12-05）：窄屏专属、并入 prevNext 功能家族

- **归属决策**：回顶部按钮**不新开 feature 开关/JS 模块**——并入 `prevnext` 功能家族：模板新 partial `features/totop.html`（同受 `[params.features].prevNext` 开关节制）、样式写进 `features/prevnext.css`、交互逻辑挂进 `features/prevnext.js`。理由：它只在文章页且只在窄屏有意义，与上下篇箭头共享「窄屏 + `body.chrome-hidden` 极简阅读」同一套场景，独立成模块只有重复的开关/挂载/守卫样板。
- **宽屏隐藏**：`.page-totop { display: none }`——宽屏由滚动条承担回顶，按钮不存在即不占位不误触；窄屏 media 块内 `display: inline-flex` 才现身。
- **窄屏定位（与箭头同家族的一员）**：`position: fixed; right: 0.5rem; bottom: calc(var(--footer-h, 3.75rem) + 0.5rem); z-index: 35`（与上下篇箭头同层，高于页脚 30、低于顶栏 50）——钉在页面右下角、固定页脚上方；毛玻璃 + 50% 圆形 + `opacity: 0.55` 半透明 + hover 恢复，与上下篇窄屏圆钮完全同一观感函数。
- **chrome-hidden 差异化行为**：与箭头「隐藏（`opacity:0 + pointer-events:none`）」不同，回顶部按钮在极简阅读态**不消失而是下移**——`body.chrome-hidden .page-totop { bottom: 0.5rem }`。语义：页脚滑出视图后它的占位空出，按钮顺势贴到屏幕最底部「占据页脚原位置」，让你在隐藏一切 UI 读长文时仍可一键回顶。它留在屏幕上不违反「极简」：它自身就是逃离极简态的救生通道。
- **交互（document 委托 + 数据属性）**：`[data-totop]` 命中（`e.target.closest('[data-totop]')`）→ `window.scrollTo({ top: 0, behavior: 'smooth' })`（`prefers-reduced-motion: reduce` 时 `auto`）；按钮列入 `INTERACTIVE` 名单，天然不会被上方「点击中央区域切换显隐」逻辑误触发。
- **文章页判定延伸**：中央点击切换的守卫由「`.page-prevnext` 在场」扩为「`.page-prevnext` 或 `.page-totop` 任一在场」——保证无上下篇的文章也能进出极简态。
- **i18n**：键 `toTop`（回到顶部）五语齐备，模板 `i18n "toTop" | default "回到顶部"` 兜底，`aria-label` 供读屏。
- **触屏「点击样式残留」根因与修复（同日修正，两轮迭代）**：触屏点按由浏览器把 touch 模拟成 mouseover，`opacity:1` 的 `:hover` 常驻按钮 → 「点完回不到半透明」；另 Chrome Android 点按 `<button>` 会命中 `:focus-visible` 焦点环残留。修法（对上下篇箭头与回顶部同家族一致生效）：① `:hover` 体包进 `@media (hover: hover)`，只给真正能悬停的指针（鼠标/触控板）；② **按压即时反馈共享化**——`.page-prevnext__link` 与 `.page-totop` 合并为同一选择器组（`opacity:.55` 通用态 + 合并 hover/pressed 块，单点维护观感一致），`:active` 与 JS `.is-pressed` 并用：`pointerdown` 同步加类（触屏极短点按下 `:active` 可能不绘制帧、按压「看不见」，类保证必现——active press），`transition-duration:80ms` 快进、松手 0.3s 慢出（fast-fade-in / slow-fade-out，短点也看得见）；`pressedEl` 显式追踪，防指针滑出后漏移除再次粘滞；③ JS 指针点击（`e.detail > 0`）后 `btn.blur()` 收掉残留焦点环，键盘激活（detail=0）保留焦点。
- **通用经验**：「页面右下角回顶按钮」这类小不点 UI，判断是否单立模块看两条——是否跨页面（是给全站，否基本贴页面功能）、是否共享场景/守卫（与既有模块共享显隐契约、命中名单、开关时合并进去，杜绝二重委托样板）。