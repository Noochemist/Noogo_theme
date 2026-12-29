> 🕒 2026-11-18 生成（Phase 0–3 完成，4/5 待续）；2026-11-23 更新（文章页重构 + 锚点治理）；2026-11-24 精简并同步分享模块最终状态。

# HugMedia 主题 · 实施落地记录（research.implement.md）

> 本文是 `research.md` 的实施对照：逐一说明方案如何在代码中落地，与实际出入处以「差异」标注。`research.md` 保持不动。

## 〇、方案与落地的总体差异（先读这段）

| # | research 设计 | 实际落地 | 原因 |
|---|--------------|----------|------|
| 1 | `define`+`template`+`templates.Exists` 分发 | `partial (printf "home/home-%s.html")` 分发，主体放 `_partials/home/`、`_partials/page/` | `templates.Exists` 在 v0.168 下行为不稳；partial 分发更稳且合目录规范 |
| 2 | 导航 `[params.nav]` | `[[menu.main]]` + `identifier`，按风格/标识动态取图标 | research 已声明原生 menu；图标动态注入为实施新增 |
| 3 | 双日期字段 | `published` 作 `publishDate` 别名，统一读 `.PublishDate` | 一致 |
| 4 | 语言 zh-hans/en | 扩展为 **5 语**（+ ja/ko/vi），按钮支持 `shortLabel`（字段放 `params` 子表） | 「可扩展更多语言」的落地 |
| 5 | 五套风格 CSS 全启用 | 5 套 CSS 齐备，但模板仅 **xhs 接线**，其余回退 xhs | 与 Phase 4 迭代规划一致 |
| 6 | KaTeX「构建时渲染」可选 | **客户端渲染 + 本地打包**（`vendor/katex-build.js` + 本地字体） | 消除 unpkg CDN 跨境延迟 |
| 7 | Pagefind「可选集成」 | 已集成（`HugMedia/pagefind.yml` + `npx pagefind`），含双轨高亮；`pagefind.yml` 于 2026-12-03 迁至主题根并去写死 glob（全量扫 HTML + 页面标记把关） | 实施补齐 |

## 一、整体架构
```
hugo.toml ──site.Params──▶ layouts/*.html ──Hugo Pipes──▶ assets/ (css + js)
   │                            │
   └── [params.style] "xhs"     └── baseof / home / page / section / taxonomy / term
```
参与方：`HugMedia/hugo.toml`、`layouts/baseof/home/page/section/taxonomy/term.html`。

落地差异：
- `_partials/shared/author.html`、`_partials/shared/post-card.html` 未单拆——作者信息由 `[params.author]` 在风格 partial 内直读；卡片抽为 `cards/card-xhs.html`。
- 404 未显式建模板（用 Hugo 默认处理）。

隔离原则落地：

| 维度 | research | 落地 |
|------|----------|------|
| 风格 × 功能 | 风格独立 CSS、功能在 base | 三层分离：`css/base/` + `styles/{style}.css` + `features/*.css` |
| CSS | Custom Properties + 风格前缀 | `body class="style-{{ .Style }}"` + 各 `styles/*.css` 定义 `--brand` 等；`styles/_base-style.css` 提供变量骨架 |
| JS | 每特性一文件 + 初始化 | `assets/js/features/*.js` + `core/`（dom-utils/event-bus/init） |
| 模板 | `partialCached` + eq style | `home.html` 经 `partial …-{style}` 分发，未实现回退 xhs |
| 构建 | `css.Build` + `js.Build` 按需打包 | `head/css.html` 只加载当前风格 + 按 features 条件加载；js 按需 `js.Build` |

## 二、五种风格
`assets/css/styles/` 下已有 `xhs / zhihu / wechat / medium / quora` 五个文件（各定义 `--brand` 与布局变量）。

- **已接线（xhs）**：`_partials/{home/home-xhs,page/page-xhs,nav/nav-xhs,sidebar-xhs}.html` + `section/section-xhs.html`、`cards/card-xhs.html`；`[params.styleOptions.xhs]`（gridColumns=5、cardRatio=3/4、showCategoryBar）；`styles/xhs.css`（brand #FB3252）。
- **未接线（zhihu/wechat/medium/quora）**：仅 CSS 变量 + `[params.styleOptions.*]` 配置预置；因 `$implemented` 白名单，切换时**回退 xhs 渲染而非报错**。

## 三、SPA（swup v4）
- 依赖：swup@^4.10.0 + preload/scroll 插件；入口 `assets/js/spa/swup-loader.js`；`containers: ['#main-content', '[data-lang-switch]']`（语言切换块随换页刷新，见 §十七）。
- `baseof.html`：`<main id="main-content" class="swup-transition-fade">`，header/footer 主体在容器外（SPA 不重挂）；**凡由页面上下文生成的 header 区块（如语言切换块）必须单列进容器随换页刷新**。
- 增强：`animationSelector` 尊重 `prefers-reduced-motion`；`ignore: ['[data-no-swup]', '.lang-switch__item']`（语言切换点击仍走整页导航，语言态涉及 `<html lang>`）；替换后广播 `theme:content-replaced` 供 features 重挂载。
- **2026-11-25 修复「图表/公式首次打开不显示、刷新才出」**：原 mermaid/katex 脚本位于 `page-xhs.html` 顶部，恰在 swup 容器 `#main-content` 内——swup 换页以 innerHTML 替换容器，内嵌 `<script>/<link>` 不执行，从首页 SPA 点击进入文章页时 vendor 库与初始化监听从未运行。修复：两 partial 迁移至 `head.html` 全站注入（`features.math/mermaid` 全局开关，katex 不再按页面 `math` 前件），首载 + `theme:content-replaced` 双路径渲染；详见编码规范 §4/§7.9。**2026-11-30 演进为按需 loader + 动态注入**（正文有公式/图表才注入 vendor，取代全站常驻），见 §十九 与编码规范 §7.9。
- 备选（Turbo / 自实现 fetch）未实落，仅记录降级链。

## 四、技术架构落地

### 4.1 构建工具链
| research | 落地 |
|---------|------|
| Hugo `css.Build`+`js.Build` | `head/css.html` / `head/js.html` 使用，生产 minify + fingerprint |
| npm 依赖 | dependencies：swup/preload/scroll/katex/mermaid；devDependencies：pagefind |
| Chroma | `[markup.highlight] style="monokai"` + `_markup/render-codeblock.html` |
| KaTeX | `vendor/katex-build.js`（import katex.mjs + auto-render）+ 本地 CSS |
- `package.json` scripts：`build`= `cd exampleSite && hugo --minify && cd .. && npx pagefind`（pagefind 从主题根读配置）；`dev`= `cd exampleSite && hugo server --disableFastRender`；`search`= `npx pagefind`（主题根）。

### 4.2 CSS 架构
```
assets/css/
├── main.css                 # 入口（base 层，无 @import，由 head/css.html 分块加载）
├── base/{reset,variables,typography}.css
├── components/{footer,header,nav}.css        # 新增布局组件层
├── features/{accessible,darkmode,lang-switch,print,responsive,search,shortcodes,syntax,toc,infinite}.css
└── styles/{_base-style,xhs,zhihu,wechat,medium,quora}.css
```
差异：research 的 `base/layout.css`、`base/grid.css`、`features/code-copy.css` 归并入 components/与风格层；`features/{infinite,share,view-toggle}.css` 为实施新增。加载顺序：base → 当前风格 → 按 `[params.features]` 开关条件（responsive/shortcodes 始终加载）。

### 4.3 JS 架构
```
assets/js/
├── main.js                 # 入口
├── core/{dom-utils,event-bus,init}.js
├── features/{darkmode,index,lang-switch,search,toc,code-copy,smooth-scroll,infinite,share,comments,view-toggle,topbar}.js
├── spa/swup-loader.js
└── vendor/{katex-build,mermaid-build}.js    # 本地打包入口（新增）
```
差异：research 的 `style-behaviors/*.js` 未建（对应 4 风格模板未接线）；新增 `features/{lang-switch,infinite,share,comments,view-toggle,topbar}.js`。

### 4.4 模板结构
| research | 落地 |
|---------|------|
| 根级 baseof/home/page/taxonomy/term/404 | ✅（404 未建）+ 新增 `section.html` |
| `_partials/head/{head,css,js,meta}` | ✅ + `link.html` |
| `_partials/nav/nav-{5风格}` | 仅 `nav-xhs.html` |
| `_partials/features/*` | ✅ toc/dark-toggle/comments/social/flag/lang-switch/katex/mermaid/reading + **share** |
| `_partials/shared/{author,post-card}` | 仅 `shared/figure.html` |
| `layouts/home/`、`layouts/page/` | → `_partials/home/`、`_partials/page/`，仅 xhs；**空目录已删除** |
| `_markup/render-image,render-codeblock` | 仅 `render-codeblock.html`（图片走 image/figure shortcode） |

实施新增：`_partials/pagination.html`（功能层分页控件 + 哨兵）、`section/section-xhs.html`、`cards/card-xhs.html`。

**home.html 分发路由（关键差异）——partial 而非 define+template**：
```go
{{- $implemented := slice "xhs" }}
{{- $style := site.Params.style | default "xhs" }}
{{- if not (in $implemented $style) }}{{ $style = "xhs" }}{{ end }}
{{- partial (printf "home/home-%s.html" $style) . }}
```
research 曾担心 `partial (printf …)` 与 `layouts/home/` 冲突；实施把风格主体放 `_partials/`（合 v0.168 目录规范），partial 分发成为自然正确的方式。

## 五、hugo.toml 参数落地
- `[params] style = "xhs"`。
- `[params.fonts]`：拉丁优先的多脚本统一字体栈（拉丁→简→繁→日→韩→通用族），一套变量覆盖混排；未按语言拆分（注释标注为进阶用法）。
- `[params.features]`：darkMode/spa/search/toc/readingTime/syntaxHighlight/codeCopy/math/mermaid/comments/socialLinks/i18n/printFriendly/accessible/**infiniteScroll**（实施新增）均 true；**share**（实施新增）=true；analytics=false。
- `[pagination]`（实施新增）：`pagerSize=3`、`path='page'`（生成 `/page/2/`）。
- `[params.meta]`、`[params.author]`、`[params.social]`、`[params.comments]`（disqus）落地。
- `[params.styleOptions.*]`：xhs（gridColumns/cardRatio/showCategoryBar）、zhihu（showHotList/answerCollaps）、medium（stickyToc/maxContentWidth）、quora（showRightRail）、wechat（maxContentWidth/showAuthorBar）——预置。
- `[params.dark] defaultMode="auto"`；`[params.share].platforms`（见十三）。
- 菜单：顶层 `[[menu.main]]`（identifier/name/pageRef/weight），`nav-xhs.html` 与 `sidebar-xhs.html` 遍历 `site.Menus.main`；新增合集/推荐/项目可选条目默认注释。
- **图标动态加载**：三级回退——先取 `resources.Get (printf "icons/%s/%s.svg" $style .Identifier)`（风格专属），缺失回退 `resources.Get (printf "icons/nav/%s.svg" .Identifier)`（通用图标），再缺失回退 `resources.Get "icons/nav/default.svg"`（默认占位图标）。`assets/icons/nav/` 按 identifier 命名通用图标（home/posts/about/collects/projects/recommends/coding），`nav/{style}/` 存风格专属（为空时自动回退通用），`nav/default.svg` 为无图标菜单项的统一占位；`openicons/` 为候选库；当前 xhs 用 Tabler。
- Front matter（archetypes/default.md）：`date / created / published / draft`；模板读发布用 `.PublishDate`，不自定义 `.Params.published`（会被内核消费）。

## 六、多语言
- 5 语各自 `[languages.xx]`（contentDir/title/label/weight）；`defaultContentLanguage="zh-hans"`；内容树 `_index/posts/projects/about/categories` 同构对译；翻译配对 = Hugo 自动配对（translationKey/相对路径）+ `lang-target` 同路径兜底。
- `_partials/pages/lang-target.html` 供切换器解析目标链接，三级策略保确定性：「有对应文章跳对应文章页、无对应跳该语言首页」——① `.AllTranslations` 自动配对；② 未命中按「去扩展名相对路径 + 目标站点 GetPage」兜底，兼容「束 posts/x/index.md ↔ 平铺 posts/x.md」异构对译（`guwen-yueyanglou`/`holmes-study-in-scarlet` 即此形态）；③ 仍无（目标语言确实没这篇）→ 首页。
- 切换器（`features/lang-switch.html`）：遍历 `hugo.Sites`，当前语言为触发钮、其余为下拉项；块元素 `[data-lang-switch]` 已并入 swup 容器随换页刷新（链接由服务端按当前页渲染，避免 header 残留旧页上下文，见 §十七）；点击链接带 `data-no-swup`/`.lang-switch__item` 走整页导航；国旗用 emoji。
- **shortLabel**：自定义字段放 `[languages.xx.params]`，`site.Language.Params.shortLabel | default $label`；触发钮用简称 + `white-space:nowrap` 保底，下拉显示全称。
- 按语言覆盖 style 的写法未启用（保持全局 `[params.style]`）。

## 七、实现进度

| Phase | 内容 | 状态 | 说明 |
|-------|------|------|------|
| 0 基础设施 | 目录/骨架/base CSS/core JS | ✅ | — |
| 1 风格 + 小红书 | 五风格变量 + 路由 + xhs | ✅ | 模板/导航/侧栏齐全 |
| 2 SPA | swup + 插件 | ✅ | — |
| 3 功能模块（3.1–3.15）| 响应式/暗黑/配色/高亮+复制/SEO/阅读/字体/TOC/搜索/评论/KaTeX/短代码/无障碍/打印/RSS | ✅ 主体 | KaTeX/Mermaid 本地打包为增强 |
| 3.16 分页 + 无限滚动 | Pagination + Infinite Scroll | ✅ | 见十一 |
| 分享模块 | share feature | ✅ | 见十三 |
| 4 其余 4 风格 | Medium/知乎/Quora/公众号 | ⚠️ 仅 CSS+配置预置 | 切换回退 xhs |
| 5 打磨验证 | 切换/断点/Lighthouse/无障碍/截图 | ⏳ 待做 | — |

## 八、目录结构（最终）
```
HugMedia/
├── hugo.toml / README.md / package.json
├── archetypes/default.md
├── assets/
│   ├── css/      main.css + base/{reset,variables,typography}
│             + components/{footer,header,nav}
│             + features/{accessible,darkmode,lang-switch,print,responsive,search,share,shortcodes,syntax,toc,view-toggle,infinite}
│             + styles/{_base-style,xhs,zhihu,wechat,medium,quora}
├── js/       main.js + core/{dom-utils,event-bus,init}
│             + features/{darkmode,index,lang-switch,search,toc,code-copy,smooth-scroll,infinite,share,comments,view-toggle,topbar}
│             + spa/swup-loader.js + vendor/{katex-build,mermaid-build}
│   └── icons/    {style}/（identifier 命名）+ features/ + socials/ + openicons/（候选库）
└── layouts/
    ├── baseof / home / page / section / taxonomy / term .html
    ├── home/section/taxonomy/term .rss.xml
    ├── _partials/   head/{head,css,js,meta,link}
    │                nav/nav-xhs · home/home-xhs · section/section-xhs · page/{page,sidebar}-xhs
    │                cards/card-xhs · pagination
    │                features/{katex,mermaid,toc,dark-toggle,comments,social,flag,lang-switch,reading,share,view-toggle}
    │                pages/lang-target · shared/figure · header/footer/terms
    │                features-enabled/features-config/is-menu-current
    ├── _shortcodes/ {audio,bilibili,callout,code-fold,figure,image,video}
    └── _markup/     render-codeblock.html
exampleSite/                     # 独立演示站（theme=HugMedia，5 语内容）
```
差异：`data/styles.yaml` 未建（风格信息来自 `styles/*.css` 变量与 `[params.styleOptions.*]`）；`static/fonts` 未启用（系统字体栈）；`render-image.html` 未建；新增 `components/`、`icons/`、`vendor/`、`pages/`、`cards/`、`pagination/`、`features/infinite.{js,css}`、`features/share.*`、`features/view-toggle.*`。

## 九、工作量对照
| Phase | 预估 | 状态 |
|-------|------|------|
| 0 基础设施 / 1 风格+xhs / 2 SPA | 0.5/1.5/1 天 | ✅ |
| 3 功能模块 | 3 天 | ✅ 主体 |
| 3.16 分页+无限滚动、分享 | — | ✅ |
| 4 其余 4 风格 | 2 天 | ⚠️ 未接线 |
| 5 打磨 | 1 天 | ⏳ |
| 合计 | ~9 天 | 主线约 6.5 天；剩 ≈3 天 |

## 十、风险与决策记录
| research 决策 | 落地 |
|--------------|------|
| CSS 纯原生 + Custom Properties | ✅ `styles/*.css` + `:root/--var` |
| JS ESM | ✅ `type:"module"` + js.Build |
| swup 优先、Turbo 备选 | ✅ swup v4 唯一实现 |
| Pagefind | ✅ 主题根 pagefind.yml（无写死 glob）+ shell，双轨高亮 |
| 评论 giscus/utterances/twikoo/waline/disqus | ✅ 挂载点 + comments.js 常驻注入（2026-11-25 §7.12） |
| KaTeX「构建时渲染」可选 | ⚠️ 客户端渲染但本地打包 |
| 字体不依赖 Google Fonts | ✅ 系统字体栈；自托管预留 |
| 分页（research 未规划）| ✅ 静态分页 + 双向无限滚动渐进增强 |
| 列表加载 | ✅ 服务端分页 + 客户端就近追加/前插，**非** fetch JSON |

## 十一、分页 + 双向无限滚动（实施新增）
> research 未规划列表分页；为列表类页面（home/section/taxonomy/term）提供「加载下一页 / 回拉上一页 / 页码直达」。

- **分层**：根级模板算 `$pager := .Paginate` 传 `(dict "page" . "pager" $pager)`；`_partials/pagination.html` 只输出通用钩子（`.infinite-pagination` + `data-current/total/page-urls/prev/next/status-*`），**无风格选择器**；风格层渲染色卡网格 `data-infinite-grid` + 放置分页控件；`features/infinite.js` 由 `features/index.js` 动态 import，实例挂 `win.infiniteScroll`，swup 换页先 destroy 再 init。
- **向下**：滚动到尾部继续上滑注入「空白区」+ 提示；上滑超视口高 **3/10**（`PULL_THRESHOLD_FRACTION`，2026-11-23 由 2/5 调低）且松手（touchEnd）才 commit 加载下一页；末页提示「到底啦」。
- **向上**：顶部哨兵 `[data-infinite-sentinel-top]` + IntersectionObserver 在顶部约 260px 区间预取上一页，新卡片插哨兵之后、以追加前首卡为锚点补偿滚动偏移（阅读不跳变）；哨兵离开后重新上膛防连发。
- **页码直达**：`data-infinite-jump` 表单按 `data-page-urls`（「页码→URL」映射）跳转；同源 `<a>` 交 swup；`history.replaceState` 同步地址栏（不产生新历史）。
- **并发锁**：`state.loading` 一次一页在途；`nextFinished/prevFinished` 标记端点。
- **手势防跳治理**（Mac 触控板抖动根因，细节见编码规范 §7.1）：回弹期全量吸纳滚轮、惯性尾窗 400ms 内权重 0.5、反向软回退、单次位移上限 150px、根级 `overscroll-behavior-y:none`、阈值 3/10 + touchEnd 回落、回落时长自适应（160ms+0.35ms/px，上限 420ms）。

## 十二、2026-11-23 迭代：文章页布局 · 标签栏 · 窄屏抽屉 · 锚点滚动
- **文章页布局**：目录固定左栏（CSS Grid `'toc content' / 'toc comments'`，`minmax(0,13rem)+minmax(0,1fr)`），目录 sticky；评论移正文底部；无目录时 `:not(:has(.xhs-toc))` 塌陷左列防留白。
- **左栏新增标签栏**：共用 partial `page-sidebar-xhs.html` 输出「目录 + 文章标签」两节，`{{- if or $toc $tags }}` 整体兜底；`.xhs-page-tags` 与首页标签阵列共用一条样式。
- **窄屏收纳**：article 内新增 `<aside id="xhs-sidenav" class="xhs-sidenav xhs-sidenav-page">`，渲染同一份 `page-sidebar-xhs.html`；复用既有抽屉契约（aria-controls/body.nav-drawer-open），topbar.js 零改动；桌面 `.xhs-sidenav-page{display:none}`，≤768px 左栏 `.xhs-toc{display:none}` 退回单列、抽屉接管。
- **锚点偏移**：根因——smoothscroll 未启用时走原生 hash 跳转，无导航偏移。修复：① CSS `main [id]{scroll-margin-top:calc(var(--navbar-height,3.25rem)+1rem)}`（主修复，scrolIntoView 与 reduced-motion 同样生效）；② JS `smooth-scroll.js` 修正 rem 被当 px 的 bug（按根字号换算 + 1rem 呼吸）。

## 十三、2026-11-24 最终态：分享模块（share feature）
- **需求**：文章页顶栏分享按钮 → 卡片「分享到」+ 配置的平台按钮（跳对应分享端点）+ 「更多」（系统分享）；与 `[params.social]`（站点所有者账号入口）解耦，独立 `[params.share].platforms`。
- **平台**：默认启用 weibo/qq/x/reddit/mastodon/facebook/telegram/linkedin/whatsapp（移除无公开分享端点的小红书/知乎/微信）；端点 URL 模板集中 `SHARE_URLS` 单表。
- **结构**：
  - `_partials/features/share.html`：按钮 + 卡片骨架，遍历 platforms 渲染（图标复用 `icons/socials/{key}.svg`，缺失回退文字）；i18n 键 `share/shareTo/shareNative/shareNativeUnsupported/share_<key>`。
  - `assets/js/features/share.js`：一次性绑定 + 全局刷新；`refresh()` 用当前 `location.href`（剥离 query/hash）+ `document.title` 运行时重填；切 `body.has-article`；`alignCard()` 窄屏把卡片位置 clamp 进视口（见编码规范 §7.8）；「更多」**常驻可见**，点击优先 `navigator.share`，不支持（http 非安全上下文等）降级复制并提示 `shareNativeUnsupported`；监听 `theme:content-replaced` 重刷 + 收起。
  - `assets/css/features/share.css`：触发按钮复用 view-toggle 视觉；`body:not(.has-article) .share-wrap{display:none}` 连盒隐藏。
  - `features/index.js`：`loadModule`/`MODULE_KEYS` 加 share、`initOnce` 挂载（header 常驻，init 一次）。
  - `nav-xhs.html`：分享按钮与视图按钮并存渲染，JS 按 `body.has-article` 互斥显隐。
  - 主题 `hugo.toml`：`[params.features].share=true` + `[params.share]`。
- **关键决策**：互斥显隐靠 `body.has-article`（文章页判定 `#main-content [data-pagefind-body]`，不绑风格）；链接运行时生成（header 常驻不能写死）；partial/JS/CSS 均为功能层，五风格共用；图标为手写描边 SVG（网络受限未下载品牌图标，linkedin/whatsapp 等已补齐）。
- **已验证**：`hugo --gc` 构建通过（五语 200+ 页）；产物含 `data-share-toggle`/`data-pagefind-body`，`data-features` 含 share；css/JS bundle 含端点字符串。

## 十四、2026-11-24 补充：favicon 与 OG 完善
- **favicon**：`assets/images/favicon.png` 经 Hugo Pipes `resources.Get` 渲染 `rel=icon` + `apple-touch-icon`（`_partials/head.html` 顶部）。
- **OG 完善**（`head/meta.html`）：新增 `og:locale`（含逐语言 `og:locale:alternate`，BCP47 转 OG 下划线格式）、`article:published_time/modified_time`、`og:updated_time`、`article:section`、`og:image:alt`；`twitter:card` 有图 `summary_large_image`、无图 `summary`，可配 `twitter:site/creator`；分享图三级兜底：bundle `og.*` > `params.meta.ogImage` > `assets/images/favicon.png`（原配置默认值指向不存在的 `/images/og-default.png`，已改为注释示例）；JSON-LD 补 `dateModified/mainEntityOfPage/articleSection/image/publisher.logo`，日期改 ISO 8601。
- **验证**：`hugo --gc --minify` 通过（五语 447 页）；首页与文章页均实测输出 `og:locale(+alternate)`、`article:*`、完整 JSON-LD。

## 十五、2026-11-25 迭代：首页分页「短页回拉上一页」修复
- **现象**：页码直达 / 上滑等操作下，section 页回拉上一页正常，但**桌面端首页**回拉失效（上滑加载下一页正常，且上滑期间之前分页会连带加载）；移动端首页正常。怀疑与触控板滚轮有关。
- **根因**：首页模板与 section 页结构完全一致，差异仅在分页数据源（首页 `site.RegularPages` vs section `.Pages`）与每页条数——首页每页仅 3 张卡，桌面宽屏**列表不足一屏**（短页）。短页下 `scrollRange = 0`、`atTail()` 恒真，顶部哨兵 / `prevArmed` 自动触发 / 非尾部分支全部失效，回拉上一页只能靠显式手势兜底。
- **为何此前修复未覆盖首页**：section 页修复（2026-11-23 §7.1）在 wheel 尾部分支只处理「正向拉下一页 / 反向软回退空白区」，缺失「反向 + 顶部触发区 + 无空白区」的 `requestPrev` 兜底，与 touch 尾部分支（已有该逻辑）不对齐。移动端触屏走 touch 分支所以正常，桌面触控板走 wheel 分支所以失效。
- **修复**（`features/infinite.js` `onWheel` 尾部分支）：补 `delta < 0 && window.scrollY <= TOP_TRIGGER_ZONE && overscroll <= 0` → `requestPrev()` 并 return，与 touch 尾部逻辑完全对齐。`overscroll <= 0` 保证有空白区时仍走软回退收起互不干扰；`requestPrev` 的方向互斥冷窗保证「上滑加载下一页」期间不连带触发上一页。
- **覆盖场景**：直达分页页 / SPA 导航进入 / 页码跳转三种进入方式（`onWheel` 与挂载来源无关，一律生效）；section 页无回归。
- 本轮经验已沉淀进编码规范 §7.11。

## 十六、2026-11-25 迭代：评论系统接入（giscus / utterances / twikoo / waline）
- **背景**：coding.02.md「评论系统」章节提出接入需求（含本地测试/Cloudflare 部署疑问）；本主题实现现状核对与调研结论均直接记录在本节，不以 coding.02.md 为调研载体。
- **缺陷修复**：
  1. 注释宣称支持 `mastodon` 但无对应分支 → 移除该配置项（不实现 Mastodon 原生评论）；
  2. `custom` 注入误落在 giscus 分支内 → 拆为独立 provider，改读文章 front matter `commentsHtml` 直接注入；
  3. 第三方 `<script>` 直写在 swup 容器内，换页 innerHTML 替换后浏览器不会执行 → 重构为「挂载点 + 常驻注入」。
- **架构**（与 mermaid/katex 同一规律，见编码规范 §7.12）：
  - `_partials/features/comments.html`：仅输出 `<div id="comments">` + `data-comments-*`（provider 及各方案参数）；`custom` 分支内联渲染。
  - `assets/js/features/comments.js`：运行时 appendChild 注入客户端并处理换页重挂——giscus/utterances 直接重注入 client.js、twikoo `destroy`+`init`、waline 销毁旧实例后 `init`、disqus 复用 `window.DISQUS.reset`。
  - `features/index.js`：`loadModule`/`MODULE_KEYS`/`rewire` 注册 comments 模块（与 share 等一致，SPA 安全）。
  - 配置集中在 `[params.comments]`：`giscusRepo(+RepoId/Category/CategoryId) / utterancesRepo / twikooEnvId / walineServerUrl / disqusShortname`。
- **接入方结论摘要**：

  | 方案 | 存评载体 | 后端 | Cloudflare 部署 | 本地功能测试 |
  |------|---------|------|----------------|------------|
  | utterances | GitHub Issues | 无需 | 前端 Pages 直挂 | 前端渲染本地可测；回调/登录需上线 |
  | giscus | GitHub Discussions | 无需 | 前端 Pages 直挂 | 同上 |
  | twikoo | 云函数 + 存储 | 需 | Workers + KV/D1 ✅ | 需先部署后端；前端挂载本地可测 |
  | waline | @waline/database | 需 | 官方推荐 Pages+Workers+D1/Upstash ✅ | 需先部署后端；前端挂载本地可测 |

  - 通用结论：四类的前端渲染逻辑本地均可验证；依赖「域名白名单/回调/OAuth/搜索索引」的部分必须上线后完整验证。
  - 选型建议：纯静态站轻量接评论选 utterances/giscus（无后端、GitHub 登录即评）；需独立数据与后台管理选 twikoo/waline（可整体部署 Cloudflare）。
- **验证**：js.Build 无诊断；待 `hugo --gc` 构建确认产物含 `data-comments-provider` 与 comments 模块。

### 2026-11-26 修订：giscus 语言归一化 + 加载参数修正（详见编码规范 §7.12）
- `zh-hans` 是 Hugo 多语言**语言键**（`defaultContentLanguage="zh-hans"`），直接输出为 `<html lang>`；giscus 官方白名单仅认 BCP47 大驼峰标签（`zh-CN/zh-TW`），`/zh-hans/widget` 属无效路径 → iframe 空白。**保持站点全局语言不变，仅在 mountGiscus 内做映射**：`zh-hans→zh-CN`、`zh-hant→zh-TW`，其余语言照传（en/ja/ko/vi 白名单内，正常）。
- 追加 `data-input-position="top"`、`data-theme="preferred_color_scheme"`；`data-loading` 显式设 `eager`。
- 「coding 文件夹页面无评论框」根因（2026-11-26 二次定位修正）：**非模板缺失、也非懒加载**——该文件夹系列文全部使用 `## 1.`「数字开头」标题，Hugo 锚点 id 为 `1-xxx`，toc.js 用 `querySelector('#1-...')` 校验抛 `DOMException`，`rewire()` 无 try/catch 串行链在 toc 节点中断，后续 comments/search/infinite 全部跳过 → 评论消失。修复为 `document.getElementById(id)`（详见编码规范 §7.14）。eager + 语言映射与本次根因解耦，均为独立正确修正。

### 2026-11-30 修订：多语言评论分立/合并（`i18nCommentShare`，评论系统公共参数）
- **背景**：各语言 URL 仅差语言前缀（如 `/p`、`/en/p`、`/ja/p`），直接按 URL/pathname 让 giscus 建讨论时，GitHub 搜索「包含式」匹配会让语言间串台（英语/日语评论串到中文页）。
- **最终方案（评审后定稿）**：giscus 两态统一 `data-mapping="specific"`，讨论定位交给自定义 `data-term`；参数为公共项 `i18nCommentShare`（`"off"` 分立 / `"on"` 合并，`"off"` 为默认），当前仅 giscus 已实现，其余评论系统该特性留日后实现：
  - `"off"`（分立）→ `data-term` = `<语言键>-<去语言前缀的路径>`（`/zh-hans/p→zh-hans-p、/en/p→en-p`），语言标识内嵌 term → 各语言讨论互不串台；
  - `"on"`（合并）→ `data-term` = 去语言前缀的路径（`/p`），各语言版本共享同一讨论。
  - 语言前缀**直接从页面取 `document.documentElement.lang`**（本主题不设 `languageCode` 时 `<html lang>` 即语言键，与 URL 前缀一致），不再经挂载点 `data-comments-giscus-lang` 传值；`zh-hans→zh-CN` 类 giscus 白名单转换留在 data-lang 本地（最小范围）。
  - 注意：分立/合并两态在讨论产生后不可切换配置（合并 term 会被「包含式」搜索串到分立 term 的旧标题）。
- **弃置文件声明**：`.prompt/scheming/hugo.example.toml` 是初始设计原型、后续弃置不用——功能改动不再向其复刻，以后任何配置变更都不更新该文件。

### 2026-11-30 修订：语言切换目标解析确定性（lang-target）
- **问题**：切换菜单只依赖 Hugo 自动翻译配对（translationKey/相对路径）。内容树「束 vs 平铺」异构（如 zh-hans `posts/guwen-yueyanglou/index.md` ↔ 其余语言 `posts/guwen-yueyanglou.md`）及文件名不规范时，自动配对失败 → 「明明有对应文章却跳首页」，用户观感行为随机。
- **修复**：`lang-target` 增加第二级「同相对路径结构兜底」——当前页文件路径去扩展名（束内页 `index/_index.md` 退为所属目录路径），再用目标语言站点 `GetPage` 查找，束/平铺同路径可互相命中；仍无对应才回退目标语言首页。
- **规则**：同构对译保持两语相对路径一致（自动配对即命中）；**同 basename 的束↔平铺异构（`posts/x/index.md` ↔ `posts/x.md`）亦属自动配对范畴、无需 `translationKey`**（源码级验证：束翻译键取目录名、平铺去扩展名，两者相等）；仅文件名不同的语义对译才须显式 `translationKey`，否则自动配对与结构兜底都无法识别、会落回首页。

## 十七、2026-11-30 迭代：语言切换「链接记忆」根因与修复（SPA 容器残留）
- **现象**：文章**直接打开 URL**（整页加载）时，语言切换互跳对应文章正常；从首页/文章列表**点卡片（swup SPA 进入）**后再切语言则异常——多数跳各语言首页、偶发跳「上一次整页加载页面」的对应文章（实例：从 ja 岳阳楼页面切中文竟然落在福尔摩斯中文页）。用户精确观察后提示此差异，排除缓存（全新浏览器/多设备复现）。
- **第一性推演与代码证据**：
  1. `.lang-switch` 块的链接由 `lang-target` **服务端按当前页渲染**（`$target.RelPermalink`），且该块位于 header、在 `#main-content` 容器之外；
  2. swup 容器原为单容器 `['#main-content']`——SPA 换页只换正文，header 内语言切换块**原样残留**；
  3. 活服务器实测首页 `/` 的语言切换链接 = `/en/`、`/ja/`、`/ko/`、`/vi/`（各语言首页），`/ja/` 上同理——从首页 SPA 进文章后残留的正是这份「首页链接」，点语言即进各语言首页；偶发跳旧文章同理（残留「上次整页加载页」的链接，即用户所称「链接记忆」）；
  4. 排除法实证：以手机 UA / 不同 Host / Accept-Language 组合直连运行中服务器，响应与链接均正确、无重定向；磁盘 `public/` 与活服务器双源核对一致——服务端无任何改写，矛头收敛到「客户端 DOM 里语言切换块未随 SPA 换页刷新」。
- **修复**：`swup-loader.js` 容器扩为 `containers: ['#main-content', '[data-lang-switch]']`——语言切换块随每次 SPA 换页用**新页服务端链接**整体替换；语言项点击仍带 `data-no-swup`/`ignore` 走整页导航（语言态涉及 `<html lang>`/Hugo i18n，必须整页）。i18n/topbar 等动态模块本就监听 `theme:content-replaced` 重挂新块事件，无需改动。
- **规则沉淀（编码规范 §4）**：header 常驻 ⇒ 凡由页面上下文（`.RelPermalink`/active 态）生成的 header 区块必须进 swup 容器随换页刷新，勿依赖 JS 事后改写。
- **验证**：Hugo watch 实时编译产物确认 `containers` 已含 `[data-lang-switch]`；用户按「首页 → 卡片 → 切语言」路径复测通过、体验提升。

## 十八、2026-11-30 迭代：代码块标题栏（单行）与文章级 author 覆盖
- **代码块标题栏**（经历「双标题栏 → JS 跳过 → 标题栏消失」排查后的**最终定型**，方法以编码规范 §7.15 为准）：
  - `render-codeblock.html` **服务端直出** `.codeblock-head`（含 `.codeblock-lang` 语言标签），语言行不依赖 JS；
  - CSS 中 `.codeblock-head` **占普通文档流**（flex 一行）——曾用 `position:absolute; top:0` 导致标题栏被后绘制的内层 `.highlight`（同为 positioned）压盖而「整体消失」，删除 public/重启 server 后依旧（层叠问题，非缓存）；占流后 pre 无需再留 `padding-top`；
  - `code-copy.js` 仅向已有 head **追加 Copy 按钮**；跳过判据「**无 `data-lang` 且嵌套**」（`!hasAttribute('data-lang') && parentElement.closest('.highlight')`）——内层 Chroma wrapper 恒被跳，永不双标题。
- **文章级 author 覆盖**：文章 front matter 设 `author` 时覆盖站点作者，`page-xhs` / `card-xhs` / `head/meta.html` 三处同步实现（读取顺序与代码见编码规范 §7.16），显示与 SEO 一致。
- 两轮修复均已构建验证（`hugo --quiet` 产物含 `.codeblock-head` 结构、meta/JSON-LD author 正确）。

## 十九、2026-11-30 迭代（续）：KaTeX/Mermaid 按需加载（长文加载优化）
- **动机数据**：正文实测仅 ~20KB（`swup-hugo.md`，1793 词），「长文加载慢」的真正大头是 `features.math/mermaid` 开启后**全站无条件注入**的 `katex.min.css` + `katex-build.js` + `mermaid-build.js`（体积最大的本地 vendor），无公式/图表页也整包加载。
- **方案**：`features/katex.html`、`features/mermaid.html` 重构为**按需 loader**（约 1KB 内联，置 `<head>`）：
  - 检测依据：公式 = `#main-content` 文本含 `$$`；图表 = 存在 `.highlight[data-lang="mermaid"]`；
  - 命中才动态 `appendChild` 注入 js.Build 产物，`loaded` 防重、`onerror` 复位；渲染 = script `onload` + `theme:content-replaced` 双路径；
  - 动态注入节点不受 swup「容器内 innerHTML 替换」影响，既免 SPA 限制又可按需，取代旧「全站常驻」。
- **产物验证**：`hugo --quiet` 后无公式/图表页静态引用计数为 0（loader 仍在，内联约 1KB）；`swup-hugo` 页含 mermaid 图、loader 内路径正确（`\/` 转义运行等价）；首载页是首页、SPA 进入含图文章 → `theme:content-replaced` 触发懒加载注入。
- **剩余优化（未实施）**：静态托管 gzip/brotli + CDN 属部署层，无需主题改动；正文分段懒加载经评估收益≈0（正文仅几十 KB）不采用；图片 lazy 可在处理 bundle 图时随 figure shortcode 一并加。
- 模板转义坑与 loader 范式沉淀于编码规范 §7.9。

## 二十、2026-12-03 迭代：左侧主导航 swup 常驻（SPA 切页不重载）
- **需求**：首页 → Section 页 SPA 切换时，顶部导航不重载，但左侧导航整块重绘（闪烁/抽屉复位），要求与顶部导航一致常驻。
- **根因**：主 sidebar 由 `home-xhs`/`section-xhs` 布局 partial 渲染在 `#main-content` **容器内**，swup 换页以 innerHTML 替换容器，侧栏随内容一并重建。
- **方案（§7.17 常驻模式）**：主 sidebar 上移至 **baseof 根级、容器外**（`<main>` 之前），独立 id `xhs-sidenav-main`；`home-xhs`/`section-xhs` 删除原 sidebar 调用（数组 `$page` 变量一并清理）；文章页窄屏抽屉 `#xhs-sidenav` 保持容器内不变，与常驻导航 id 不冲突；汉堡 `aria-controls` 双 id 同指。
- **换页同步（topbar.js `syncSidenav`）**：`theme:content-replaced` 后按 `#main-content` 内是否存在 `article` 判定文章/列表，刷新 body `is-page`/`is-list`（CSS `body.is-page #xhs-sidenav-main{display:none}` 控制显隐）；主导航 active 按 `location.pathname` 与 `a.pathname`（均去尾部斜杠）比对重算 + `aria-current`。`features/index.js` 中 topbar 不随 rewire 重建（常驻监听一次挂载）。
- **产物验证（exampleSite 构建实证）**：首页/Section/分类页 `body` 均直出 `is-list`、`#xhs-sidenav-main` 在 `#main-content` 外；文章页 `body` 直出 `is-page`、主导航在容器外、页内抽屉 `xhs-sidenav-page` 与容器共存；JS/CSS 产物中 `syncSidenav`、`body.is-page #xhs-sidenav-main` 规则均已落盘。

## 二十一、2026-12-03 迭代（收尾）：关于页复用 Section 布局（消除 SPA 互切文字跳变）
- **用户决策**：为避免「避免文章页副作用而给 about 定制 `.xhs-copy`」带来 about 与 Section 页文字起始位置/边距不一致、SPA 互切时文字跳变不和谐，用户**拒绝全部专属模板写入**，明确「关于页直接复用 Section 模板，等以后有需求再特别修改」。
- **实现（§7.18，最终版）**：新建 `layouts/about/page.html`——渲染与 `section-xhs.html` 完全一致的 `.xhs-layout > section > .xhs-section-head`（`h1.xhs-section-title` + `.xhs-section-desc` 放 `.Content`）；**不输出** `<article>`（无目录/文章头）、不渲染卡片网格、无评论区，无任何专属 class。
- **关键改造**：about 是 kind=page，`baseof` 默认 body 类按 `.IsPage` 输出 `is-page` 会隐藏常驻主导航。`baseof.html` 因此将 body 类判定改为可覆盖的 `body-state` block（默认 `if .IsPage` 分支不变），about 模板内 `define "body-state"` 直出 `is-list`；配合 JS `syncSidenav`（容器内无 `article` → `is-list`）双保险生效，左侧导航与首页/Section 页一致常驻。
- **产物验证（exampleSite 构建实证）**：zh/en about 页 `body class="style-xhs is-list"`，`xhs-section-head/xhs-section-title/xhs-section-desc` 结构、起始位置与 posts Section 页完全一致；posts 页 `is-list`、文章页 `is-page`、首页 `is-list` 均不受影响。
- **一行结论**：纯内容单页（about 等）对齐 Section 的最短路径 = 复用 Section 头部布局，不注 `data-pagefind-body` 不造专属容器；只有真正要定制信息架构的落地页才开专用模板。

## 二十二、2026-12-04 迭代：文章页面包屑导航（仅文章页、左栏顶部）
- **需求**：仅在文章页左侧目录栏最上部（顶栏下方）添加面包屑 `首页 > 一级 Section > …中间层级… > 标题`；一级 Section 为 Content 根目录内容目录（文章/编程/合集），中间层级（如成语合集）可缺省；空间不足时中间层级优先省略。
- **方案**：`_partials/page/breadcrumb-chain.html`（partial 自递归沿 `.Parent` 收集祖先链，v0.168 支持 partial `return`）+ `_partials/page/breadcrumb.html`（渲染与截断，省略号为 `…`）；**插入 `page-sidebar-xhs.html` 最顶部**——桌面 `.xhs-toc` 与窄屏汉堡抽屉 `#xhs-sidenav-page` 共用该 partial，一处改动双形态生效；面包屑 partial 仅被文章页布局 `page-xhs.html` 调用，无其他页面输出路径。
- **省位与样式（2026-12-04 迭代修订）**：无中间层级（链 ≤3）时完整显示；存在中间层级（≥4 节点）即折叠为 `首页 › Section… › 标题`——省略号并入 section 项内（无独立分隔符，省一个 `›` 宽）；首页**禁缩 `li`**（`flex:0 0 auto` + `min-width:max-content`；禁内层 `a` 无效——li 才是 ol 的 flex item，被压窄后 `overflow:hidden` 裁剪成「首」）；分隔符改 `--color-muted` 提升可见度；长标题每项 `a`/`<span>` 独立 `min-width:0` + `text-overflow:ellipsis` 逐项省略（裸文本放 flex li 不参与省略、越界压住相邻分隔符，即「分隔符与文字重叠」根因），完整文本走 `title` 悬浮。
- **产物验证（exampleSite 构建实证）**：`collects/idioms/idiom-01-hua-she-tian-zu` 折叠链渲染为 `首页 › 内容合集… › 画蛇添足`（省略号并入 section 项、无独立分隔符，桌面左栏与窄屏抽屉两处均输出，`title` 均带全称）；`posts/code-optimization` 无中间层为 `首页 › 文章 › 代码优化示范与阅读计时` 完整显示；首页/Section/分类/标签/about 构建产物均无 `xhs-breadcrumb`；样式已入 `css/styles/xhs.css`（分隔符 `--color-muted`、`li:first-child` 禁缩、`a`/`span` 逐项省略规则落盘）。
- **附注**：折叠分支已由 4 层 idiom/figure 页实证（不再仅逻辑覆盖）；更深场景（5+ 层全带 `_index.md`）行为一致——中间全部折叠。

## 二十三、2026-12-04 迭代：目录栏固定头部框体（面包屑/标题/全部折叠钉顶）+ 顶带收窄
- **需求**：① 目录随读滚动时面包屑被滚出栏顶、像被顶栏下方「一整行不可见遮挡带」盖住；② 点「全部折叠」时面包屑跳跃式重现——用户选定**方案3**：面包屑 + 目录标题 + 全部折叠按钮做成固定头部框体，下方目录单独滚动；③ 面包屑上移、收窄与顶栏间距。
- **根因（双症状同源）**：`.xhs-toc` 是唯一滚动容器，阅读跟随滚动把整栏内容（含头条）滚出栏顶；折叠使内容高度骤减触发 scrollTop 钳制、头条跳回。「不可见遮挡带」非 DOM 元素 = 顶栏毛玻璃下沿渐变带 + `main` 顶部 2rem 内边距空带。
- **方案③实现（纯 CSS，无模板变更）**：`.xhs-toc` → flex column + `overflow:hidden`；`.toc` 独立 `overflow-y:auto` 成为唯一滚动区（`min-height:0` 前提）；`.toc__title` sticky 钉列表顶（背景铺底 + margin→padding 盖间隙）；面包屑与标签 flex 钉头不缩放；`.xhs-article` 上收 1rem（`margin-top:-space-4`）使栏体静态位 = sticky 钉位，自此零位移。
- **JS 伴随修改**：`features/toc.js` `revealInContainer` 滚动目标改为「桌面滚 `.toc` 列表区、抽屉/`.toc--sticky` 滚各自容器」；双 TOC 遍历（桌面左栏 + 窄屏抽屉）行为不变。
- **改动文件**：`assets/css/styles/xhs.css`（`.xhs-article`/`.xhs-toc` + 新增 4 条头部框体规则）、`assets/js/features/toc.js`（滚动目标选择）。
- **验证**：`exampleSite` 下 `hugo --gc` 构建通过（exit 0）、IDE 诊断零报错；滚动/折叠时头部框体纹丝不动的行为验证留待用户实测。
- **派生回归与修复（同日实测反馈）**：方案③把滚动容器下沉后，折叠箭头「左方热区」失效。根因：热区按钮按 `--toc-edge` 向左越界进容器左内边距，「负 margin + 等量 padding 回补」原本布在旧滚动容器 `.xhs-toc` 上；滚动器换为 `div.toc` 后裁剪边界左移，越界段被 `div.toc` 内容盒裁掉。修复：同款手法下放到 `.xhs-toc .toc`（`margin-left:-edge + padding-left:edge`），`.`xhs-toc` 自身保留原手法吸收左移。经验已沉淀至编码规范 §7.21（通则：越界量必须落进最近可裁剪祖先的 padding 盒，滚动器下沉须同步下移该手法）。

## 二十四、2026-12-04 迭代（收尾）：目录栏与窄屏抽屉同构收敛为通用框体（标签回归滚动区 + 双侧代码复用）
- **需求（三合一）**：① 方案③把文章标签 `flex:0 0 auto` 钉在栏底、与固定头部**双重挤压**目录可用高度——要求标签回归、仍附属列表末尾一体滚动；② 窄屏汉堡抽屉同样要求「顶部面包屑 + 目录标题做成 fixed header frame、仅列表独立滚动」；③ 左栏目录与抽屉目录**功能一致**，要求代码复用——一处改动双形态生效，消除两份独立维护逻辑。
- **方案（同构框体范式通用化）**：
  - **模板**：两处 `<aside>`（桌面 `.xhs-toc`、抽屉 `.xhs-sidenav.xhs-sidenav-page`）**追加同一通用类 `toc-frame`**（仅 [`page-xhs.html`](file:///Users/schore/zscodes/drhugo_theme/HugMedia/layouts/_partials/page/page-xhs.html) 两行）；两侧本共用同一 partial，只需在 [`page-sidebar-xhs.html`](file:///Users/schore/zscodes/drhugo_theme/HugMedia/layouts/_partials/page/page-sidebar-xhs.html) 面包屑之后新增一层 `<div class="toc-frame-scroll">` 包裹目录+标签——**标签天然回归列表末尾**、不再独立钉底；
  - **CSS**：固定头部规则从 `.xhs-toc` 专属选择器抽离为通用 `.toc-frame`/`.toc-frame-scroll`（`xhs.css`）：`.toc-frame` = flex column + overflow:hidden（容器不滚动）；`.toc-frame-scroll` = 唯一滚动区（flex:1 + min-height:0 + overflow-y:auto + 「负 margin + padding 回补」热区手法**下沉到此处**）；`.toc-frame .xhs-breadcrumb { flex:0 0 auto }` 钉头；`.toc-frame-scroll .toc__title` sticky 钉顶、底色改 `var(--toc-frame-surface, var(--color-canvas))`——桌面默认画布色、抽屉由媒体查询内 `.xhs-sidenav` 追加 `--toc-frame-surface: var(--color-surface)` 以浮层色铺底；**删除** `.xhs-toc .xhs-page-tags` 钉底规则与旧 `.xhs-toc .toc` 滚动规则；
  - **JS**：`features/toc.js` `revealInContainer` 滚动目标三选一（桌面/抽屉/`--sticky`）收敛为一行 `link.closest('.toc-frame-scroll, .toc--sticky')`——两侧同构后无需再分辨。
- **产物验证（exampleSite 构建实证）**：`hugo --gc` 构建通过（exit 0，646 页）；产物 HTML 桌面左栏直出 `<aside class="xhs-toc toc-frame">`、抽屉直出 `xhs-sidenav xhs-sidenav-page toc-frame`，同一文章页内 `.toc-frame-scroll` 两处（712/1886 行）各包裹 `.toc__title`（sticky 钉区顶）与 `.xhs-page-tags`（标签落滚动区末尾、818/1992 行）；CSS 产物 `.toc-frame-scroll`/`--toc-frame-surface` 规则落盘。抽屉滚动形态（drawer 内列表独立滚动 + 面包屑钉头）行为验证留待用户实测。
- **维护收益**：此后目录样式/交互只改 `toc-frame` 通用类一处，桌面与抽屉同源生效；专用差异仅剩定位/宽度/边距与 `--toc-edge`/`--toc-frame-surface` 两个变量赋值。

## 二十五、2026-12-04 迭代（回归修复）：通用 `toc-frame{display:flex}` 泄漏致桌面端抽屉目录与左栏重叠
- **用户实测反馈**：本迭代发布后「左侧目录栏产生两份目录叠在一起、页面错乱」。
- **根因（同特异级联晚到者胜）**：桌面端隐藏页面抽屉的 `.xhs-sidenav-page{display:none}`（0-1-0）定义在 380 行；上一轮通用化新增的 `.toc-frame{display:flex}` 同特异 0-1-0 却落在 641 行（晚于）——CSS 同特异性按出现顺序取末者，`display:flex` 在桌面端压过 `display:none`，把本应隐藏的页面抽屉 `<aside.xhs-sidenav.xhs-sidenav-page.toc-frame>` 强制显示；而 `.xhs-sidenav` 基类自带 `position:fixed`+`width:12rem`+左缘定位（简化前主导航用），与桌面左栏 `.xhs-toc`（同左缘、`--toc-edge` 同源）重叠于同一落点 →「两份目录叠在一起」。窄屏本无碍（媒体块本就使其显示），破损仅在桌面端。
- **修复（特异性分级，不依赖源序）**：桌面隐藏规则升级为 `.xhs-sidenav.xhs-sidenav-page{display:none}`（0-2-0）——特异性直接压过 `.toc-frame` 的 0-1-0，不再与「晚到」赛跑；同时窄屏媒体块内补同特异 0-2-0、位置更晚的 `.xhs-sidenav.xhs-sidenav-page{display:flex}`（抽屉需 flex 列同构框体）——≤768px 时它盖过同特异早到的隐藏规则、抽屉照常离屏待滑入。**要点**：不能把隐藏规则统一提成 0-2-0 而忘了媒体块内接管（否则窄屏抽屉永不显示）；媒体查询不参与特异性比拼，对抗「通用类晚到」只能靠特异性升级 + 各自状态分区接管。
- **产物验证（exampleSite 构建实证）**：`hugo --gc` 构建通过；产物 `xhs.css` 级联序 = 380 隐藏(0-2-0) → 491 媒体块接管(0-2-0) → 641 通用 `.toc-frame{display:flex}`(0-1-0)；桌面端仅 380 生效（抽屉 display:none）、窄屏 491 取胜。行为验证留待用户实测。
- **教训沉淀**：编码规范新增 §7.22（通用共享类与状态规则的特异性分区通则）。

## 二十六、2026-12-04 迭代（面包屑省略项最小宽度 · 六~十一轮合并收口）：混排保底两难的最终解法
- **主线（六~十一轮）**：面包屑各链项最小宽度在「折叠截短（英 1 字母）」与「词后尾洞（箭头间距失衡）」间反复打地鼠——六轮发现韩语 i18n 最短词「글」=1em 让 em 封顶失效；七轮改 `:lang()` 分区；八轮补 `li` 层下限；九轮提出「min-width 裹 max-content」恒式；十轮实测该式**非法**——`max-content` 是关键字，作 `min()` 入参整条声明被浏览器丢弃，所有保底静默失效（「间距正常」只是失效假象）；十一轮确认死结在「固定数值标尺感知不了内容文种」（中文页拉丁词 Coding 被 2em 截成两字母、英文短词 Posts 被 5ch 撑出词后空洞）。
- **最终形态（落盘）**：默认 `li/a/span` 全 `min-width: 0`；仅两处禁缩（`flex:0 0 auto; min-width:max-content`）——首页 `li:first-child`、第二级统一锚点 `li:first-child + li`（折叠/非折叠均为链第 2 个 li，加 `max-width:100%` 兜底）；压缩单体化给当前项标题（`flex:1 1 auto; min-width:0`）；文种分区仅保留折叠当前项 span（`li.xhs-breadcrumb-section + li.xhs-breadcrumb-current span`：5ch / zh·ja 2em / ko 1em）。
- **产物验证**：源文件逐条核对无含关键字 `min()` 声明、`max-content` 均作直接值；用户实测正常（中文 Coding 页加英文 Posts 页、韩语页）。
- **经验沉淀**：编码规范 §7.24 已合并重写为「十一轮收敛」单节四通则（max-content 只能作直接值、混排不设数值保底、ch 全角陷阱、保底 ≤ 最短词）+ 悬停态显式给值。九轮 `min(保底, max-content)` 为错误结论已剔除，勿复用。

## 二十七、2026-12-05 迭代：文章页上下篇导航（prevNext feature，宽/窄双态）
- **需求**：（1）宽屏下文章页下方左右各一枚固定（不随页面滚动）的上一篇/下一篇箭头；（2）窄屏下改为屏幕中央左右边缘半透明指示箭头（无文字），点击屏幕中央区域时指示箭头 + 顶部导航 + 底部 Footer 整体隐藏/出现。
- **形态落地**：新增 Phase 3 功能模块 `prevnext`（开关 `[params.features].prevNext`）：
  - `_partials/features/prevnext.html`：输出 `<nav class="page-prevnext">`，`.NextInSection/.PrevInSection` 生成上一篇（更早）/下一篇（更晚）；箭头用 `assets/icons/features/chevron-left|right.svg` 内联（`resources.Get` + `.Content | safeHTML`）；i18n 键 `prevNext/prevPost/nextPost` 五语齐备。
  - `assets/css/features/prevnext.css`：`.page-prevnext__link{position:fixed; z-index:35}`；宽屏钉下方左右（`bottom: calc(var(--footer-h) + 1rem)`，胶囊+文字）；`@media (max-width:768px)` 转为 `top:50%` 边缘半透明圆钮、隐藏 `.page-prevnext__label`；`body.chrome-hidden` 时箭头（`opacity:0;pointer-events:none`）、`header[data-floating-nav]`（`translateY(-100%)`）、`footer`（`translateY(100%)`）整体隐藏。
  - `assets/js/features/prevnext.js`：常驻模块（仅挂入 `features/index.js` 的 `initOnce`，不进 rewire——document 级委托 + body 类，不依赖容器内 DOM 存活）；窄屏点击正文中央区域切换 `body.chrome-hidden`；`a/button/input/…/header/footer/.page-prevnext__link/.xhs-sidenav` 命中及 `nav-drawer-open`/`search-open`/拖选文本时跳过。
- **产物验证**：`hugo hugo --source exampleSite` 构建；JS 无诊断告警。
- **经验沉淀**：编码规范 §7.25 已追加（上下篇顺序语义、常驻模块挂载位、chrome-hidden 类契约）。
- **迭代修正（同日）**：（1）宽屏左右箭头由「视口边缘为基准」改为「以正文内容列左右缘为基准」——功能层定位改用 CSS 变量 `--page-prevnext-prev-left/next-right`（默认仍贴视口 1.5rem，其他风格不受影响），xhs 风格层利用 `.xhs-article:has(.xhs-toc)`/`:not(:has(.xhs-toc))` 相邻兄弟选择器覆写为「main 居中留白 + 内距 + 目录列 13rem + 列距 2rem」/「仅居中留白 + 内距」的公式，避免箭头跑到目录栏左端；（2）窄屏点击切换限定**仅文章页**生效——click 兜底判断 `document.querySelector('.page-prevnext')` 在场才切换，首页/Section 无此 DOM、不切换，杜绝「顶栏/页脚消失而屏幕全是卡片无空白可点恢复」的死态。

## 二十八、2026-12-05 迭代：Markdown 表格横向滚动（窄屏不截断）
- **需求**：窄屏下内容超宽的 Markdown 表格会被右侧窗口截断，用户明确要求「手拖滑动表格」（触屏原生横向拖动）。
- **方案（render hook 源头包裹，服务端直出）**：Hugo v0.14x+ 新增表格渲染钩子 `_markup/render-table.html`——Hugo 将 `THead/TBody`（结构化行×单元格）传入，**没有 `.Inner`/`.Table` 原始 HTML**（与 codeblock/link hook 同是 render hook 但 context 不同），需按 GFM 语义手动重建 `<table>`；输出 `<div class="table-scroll">` 包裹后再按行 `range`、单元格 `range .` 输出 `<th>/<td>`，`.Alignment`（left/center/right）映射内联 `style="text-align: …"`，`.Text` 为 `template.HTML`（内联 HTML 已转义，`&lsquo;` 实体保留）。
- **命名陷阱**：文件必须是 `render-table.html`，写成 `table.html` 会被 Hugo 判为 `unrecognized render hook template` 而**静默跳过**（初始踩过）；表格钩子自 Hugo v0.14x 起可用，当前 v0.168 实测正常。
- **CSS（基础层 `base/typography.css`）**：`.table-scroll{ max-width:100%; overflow-x:auto; -webkit-overflow-scrolling:touch; overscroll-behavior-inline:contain; margin:var(--space-6) 0 }` + `.table-scroll table{ margin:0; min-width:100% }`——触屏手指原生拖动横向滑动（无需 JS），`overscroll-behavior-inline:contain` 防横向滚动链冒泡到整页；`min-width:100%` 保证不足一屏的表格仍占满容器。
- **避免过度设计**：不加 `white-space:nowrap`（会把本可换行的窄表格也逼出滚动条）、不做负 margin 出血（破坏 main 内边距观感）、不加 JS 手势（原生横向滚动已覆盖触屏/Shift+滚轮）；swup 换页后容器随 `#main-content` 重建、无需 rewire。
- **产物验证**：`hugo --source exampleSite` 构建通过；56 个含表格页面全部输出 `<div class="table-scroll">…</table></div>`，grep 校验零裸 `<table>`；CSS 产物含 `.table-scroll` 规则。行为验证（窄屏手拖）留待用户实测。
- **经验沉淀**：编码规范 §7.26 已追加（render-table 命名、context 结构、滚动容器契约、通用经验）。

## 二十九、2026-12-05 迭代：文章页回顶部按钮（窄屏专属，并入 prevNext 功能家族）
- **需求**：窄屏为文章加回顶部按钮——只有上箭头、无文字、半透明、风格与上下篇相同，位于页面右下角、Footer 上方；点击屏幕中央进入极简阅读（`body.chrome-hidden`，顶栏/上下篇/Footer 全隐藏）时，按钮下移至屏幕最底部占据 Footer 原位置。
- **形态落地**（并入既有 `prevnext` 功能家族，不开新 feature/JS 模块）：
  - `assets/icons/features/chevron-up.svg`：新增上箭头图标（与左右箭头同规范，24×24 stroke 内联）。
  - `_partials/features/totop.html`：`<button class="page-totop" data-totop>`，`resources.Get` 内联图标；同受 `[params.features].prevNext` 开关节制；随 `page-xhs.html` 在 `prevnext.html` 之后引入。
  - `assets/css/features/prevnext.css`：宽屏 `display:none`；窄屏 `@media (max-width:768px)` 现身——`position:fixed; right:.5rem; bottom:calc(var(--footer-h) + .5rem); z-index:35`，毛玻璃圆形 `opacity:.55` hover 恢复，与上下篇窄屏圆钮同观感；`body.chrome-hidden .page-totop{bottom:.5rem}`——Footer 滑出后按钮下移占据其原位置，成为极简态的「逃生通道」（与箭头 opacity:0 隐藏的差异化行为）。
  - `assets/js/features/prevnext.js`：`INTERACTIVE` 名单追加 `.page-totop`；新增 `[data-totop]` document 委托点击 → `window.scrollTo({top:0,behavior:'smooth'})`（尊重 `prefers-reduced-motion`）；文章页切换守卫扩为「`.page-prevnext || .page-totop` 任一在场」。
- **迭代修正（同日 · 一轮）**：触屏点按后按钮停留在「点击样式」（`opacity:1` + 品牌色 + 焦点环）回不到半透明——根因是触屏 `:hover` 粘滞 + Chrome/Android 点按命中 `:focus-visible`。修复：`:hover` 体收入 `@media (hover: hover)`、按压反馈改即时 `:active`、JS 指针点击 `btn.blur()`；对上下篇箭头同族一致生效。编码规范 §7.27 已追加「触屏点击样式残留」条目。
- **迭代修正（同日 · 二轮）**：首轮后用户反馈——按压反馈不明显（触屏极短点按下 `:active` 不绘制帧、「看不见」状态改变），且要求与上下篇箭头观感/复用一致。二轮落地：① CSS 状态块重构为共享选择器组——`.page-prevnext__link, .page-totop { opacity:.55 }` 通用态 + hover/pressed 合并（同一观感函数，单点维护）；② JS `pointerdown` 同步加 `.is-pressed` 类（`:active` 与 `.is-pressed` 并用，`pressedEl` 显式追踪防滑出粘滞），并加 `transition-duration:80ms` 快进、松手 0.3s 慢出——极短点按也必现按压态；JS/CSS 复用同一 `PRESS_SURFACES = '.page-prevnext__link, .page-totop'` 选择器串。产物（`.is-pressed`、`pointerdown`、80ms 过渡）构建校验通过；实机观感留待用户实测。

## 三十、2026-12-06 迭代：测试体系标准化（L0/L1 自动 + 矩阵 + 用例库）
- **设计**：`.prompt/test_design.md` 为总设计（参照 `.prompt/test_design/` 通用方法与项目规范两份文档）；四级分层 L0（单测）/L1（集成）/L2（浏览器）/L3（人工），Feature 矩阵 S0 基线/S1 全关/S2 单开/S3 单关。
- **脚本选型**：跨平台（Win/mac/Linux）用 Python 3 stdlib 零依赖替代 Bash；Vitest 按默认建议暂不引入，原三个 JS 纯逻辑（anchor-id 清洗、term 计算、lang-target 三态）改为集成层静态断言覆盖，保持零新增依赖。
- **落地骨架**：`tests/run_tests.py`（总入口，退出码 0/1/2/3）+ `tests/lib/`（common/builder/configmatrix/server/htmlchecks）+ `integration/t00~t70` 八套件；`package.json` 桥接 `test` / `test:matrix` / `test:matrix:quick`；`.gitignore` 忽略 `tests/reports/`。矩阵 overlay 由 configmatrix 程序化生成（basic 21 变体、full 40 变体），写入 `reports/overlays/`，`fixtures/config/` 只留手写参照样例。
- **实测产物契约校准**（写定了之前假设依据）：`<html data-config>` 由 Hugo `jsonify|safeJS` 输出、含 HTML 实体转义（`&#34;`）——解析前须 unescape；`data-features` 为多行逗号分隔的小写键列表；swup 双容器（`#main-content` + `[data-lang-switch]`）、分页钩子、评论挂点等契约以此为准。
- **断链分类策略**：`t60_internal_links.py` 用 `<article>/<main>` 容器区分模板区（chrome）断链 FAIL（回归拦截）与正文区断链 WARN（仅内容质量提示），避免示例内容自身笔误阻塞主题回归。服务端 `server.py` 补 `protocol_version="HTTP/1.1"` 使 keep-alive 复用生效。
- **SPA 开关联动**：S3 单关 spa 断言 `mtx-07/mtx-07b` 落在矩阵阶段（t40 full 分支）——检查变体 `build-s3-spa` 产物无 `swup-loader.js` 且 `data-features` 无 `spa` 键；基线 t70 仅做 swup 资产存在与非空校验。
- **用例库与文档模板**：`tests/test-cases/`（feature-style-switch、release-regression 人工核对清单）；`docs/development/testing/`（test-plan 摘要模板、regression-checklist 按改动范围选回归、release-report 三态模板）。
- **基线回归结果**：`npm test` 基线 109 断言 106 通过 0 失败（3 WARN 均属预期：math 按需加载契约、正文区示例内容断链）；`--matrix full` 40 变体全部构建成功，t40 矩阵断言全过（含 mtx-07/mtx-07b），最终退出码 0。