# 疑难经验索引

> 更新于：2026-12-28

> 所有疑难经验存放在 `.project-flow/agent_lessons/`，每条经验一个独立文件。
> 文件名即检索入口：`YY-MMDD-疑难经验名称.md`。Agent 先读本索引定位，命中后只读对应文件，不要遍历其他经验文件。

> **重点经验**（先查先读，首行标记「优先级：重点」）：`26-1217-编辑挂起规则不可执行与批量sed优先.md`

## 命名与检索

- **文件名规则**：`YY-MMDD-疑难经验名称.md`，日期取「首次遇到」日期，名称用中文症状短语、不含空格。
- **编号规则**：索引中的 `LESSON-NNNN` 仅用于交叉引用，不进文件名。
- **检索顺序**：本表按编号 / 文件 / 症状关键词 / 标签 / 适用场景定位 → 打开命中的单个经验文件 → 验证适用场景。

## 经验清单

| 编号 | 文件 | 症状关键词 | 标签 | 适用场景 | 状态 | 最后验证 |
|---|---|---|---|---|---|---|
| LESSON-0020 | `26-1228-文言语言键zh-lit非BCP47静默回退默认语言.md` | 多语言站点某语言页 i18n 文案回退默认语言、翻译文件在却不生效、服务端直出即错且无报错（语言键非合法 BCP 47：`zh-lit` 的 `lit` 为 3 字母非脚本非区域，`language.Make` 返回 Und 致翻译文件以 `art-x-` 前缀注册、与查找键不匹配；改标准代码 `lzh`） | #hugo #i18n #bcp47 #language-key #fallback #zh-lit #lzh | Hugo 新增语言键 / i18n 翻译文件存在但渲染回退默认语言 / 非标准子标签语言键命名 | 已验证 | 2026-12-28 |
| LESSON-0019 | `26-1226-挂载内容osReadFile路径与Substr截断.md` | `os.ReadFile .File.Filename` 读挂载文章静默返回空致 front matter 过滤失效（须用 `.File.Path` 挂载相对路径）；模板截断 `strings.First` 不存在、`slicestr` 短串越界报 `slice bounds out of range`（须用宽容的 `strings.Substr STRING START LENGTH`） | #hugo #module-mounts #os.ReadFile #File.Path #strings #template | Hugo 模板 `os.ReadFile` 读内容源文件 / 模块挂载外部内容 / 模板按前缀截断字符串 | 已验证 | 2026-12-26 |
| LESSON-0018 | `26-1223-node_modules站点根与jsBuild查找.md` | Hugo js.Build 打包 npm 依赖报 cannot resolve swup / not allowed（依赖装在主题目录而非站点根，向上查找够不到）；allowread `'../node_modules'` 仅在符号链接场景生效 | #hugo #js-build #node_modules #npm #allowread #security | Hugo js.Build 打包 npm 依赖 / 依赖装主题目录或工作目录之外 / submodule 引入主题 | 已验证 | 2026-12-23 |
| LESSON-0017 | `26-1219-分页交互常驻兜底与视口锚点定位.md` | 无限滚动下点击上下页 URL 正常增减但视口不滚动到目标页（已叠加载仅平移页码/未叠加载按手势坐标保持）；关闭 infiniteScroll 后输入页码点跳转按钮无响应（跳转接管写在按开关条件加载的 infinite.js 内，开关关闭模块不存在，而无 action 的原生 form 提交原地刷新）；上滑加载下一页后新页位置随机漂移（finishPull soft 软交回落动画每帧 keepPinned 钉底，新增内容就位文档变高后被钉到新文档底部）；上下页换页后目标页首卡被顶部悬浮导航栏遮挡（scrollToPageStart 用文档绝对坐标滚动未预留顶栏高度）；修复= pageStarts 页起点坐标表+scrollToPageStart 定位（按钮路径 viaButton:true 跳过锚点补偿、shiftCurrent 平移后定位并重置 prevArmed 防滑过触发区连追加载；滚动目标减 stickyHeaderOffset 实测顶栏盒高+1rem）+ 新建 pagination-jump.js 常驻无条件挂载的 submit 委托原生导航（infinite.js 接管时打 data-jump-handled 标记兜底让位防双处理）+ loadNext 收尾改硬收拢 finishPull() 取消钉底回落动画 | #infinite-scroll #pagination #anchor #viewport #progressive-enhancement #conditional-loading #fallback #keepPinned #sticky-header #offset | 手势与按钮共用加载实现需显式区分行为 / 功能开关条件加载下需常驻兜底的表单接管 / 改开关类功能后 git diff 复核配置残留 / 加载完成后软交回落动画 keepPinned 会钉底致位置漂移 / 文档绝对坐标锚点定位需减悬浮顶栏高度 | 已验证 | 2026-12-20 |
| LESSON-0016 | `26-1219-无限滚动分页按钮swup竞争与双向冷窗.md` | 上一页/下一页页码跨档乱跳、加载上一页后滚动补偿自动连退多页、输入页码跳转按钮无响应（一度输入框先回旧值再变目标值）、关闭无限滚动后同一分页条排版崩溃；四层叠加：swup v4 委托不查 defaultPrevented 致双加载 + 单向冷窗/未解除顶部触发臂 + 输入脏态被异步回写 + ±1 语义与手势远端指针混用；另分页条骨架落在按开关打包的 infinite.css 致关闭即排版崩溃；修复= data-no-swup+stopPropagation 双保险、双向冷窗+prevArmed 解除、输入脏态+jumpPending、blur 跳转意图跳过 refreshControls 防输入框中途回写、按 data-page-urls 做页码±1 并用 stackedPages 已叠仅平移、骨架迁入始终打包的 responsive.css 且变量用使用处 fallback | #swup #infinite-scroll #pagination #event #cooldown #overflow-css | swup SPA 下就地交互被抢（先查 data-no-swup）/ 无限滚动分页疑难 / 功能 CSS 按开关打包导致排版崩溃 | 已验证 | 2026-12-20 |
| LESSON-0002 | `26-1124-header常驻数据运行时生成.md` | header 常驻下分享链接/标题写死，换页后陈旧 | #swup #header #share #has-article | header 常驻 + 页上下文数据 | 已验证 | 2026-12-16 |
| LESSON-0003 | `26-1125-swup容器内静态脚本不执行.md` | 容器内静态 script/link 被丢弃、内嵌脚本不执行 | #swup #spa #katex #mermaid | 公式/图表按需加载 | 已验证 | 2026-12-16 |
| LESSON-0004 | `26-1125-无限滚动残留实例与存活断言.md` | 无限滚动残留实例、换页后重复请求 | #swup #infinite-scroll #isConnected | 双向无限滚动 / SPA 换页 | 已验证 | 2026-12-16 |
| LESSON-0005 | `26-1125-第三方评论脚本注入与生命周期.md` | 第三方评论换页不重挂 / 重复注入 | #swup #comments #giscus #lifecycle | 评论系统挂载与生命周期 | 已验证 | 2026-12-16 |
| LESSON-0006 | `26-1130-header动态块进swup容器.md` | 语言切换链接记忆失效、动态块未进容器 | #swup #i18n #lang-switch #header | 语言切换 / header 动态块 | 已验证 | 2026-12-16 |
| LESSON-0007 | `26-1203-左侧主导航swup常驻.md` | 主导航换页闪烁、active 状态丢失 | #swup #sidebar #sidenav #topbar | 容器外常驻导航 + active 重算 | 已验证 | 2026-12-16 |
| LESSON-0008 | `26-1203-搜索跨页高亮与kw参数清理.md` | 搜索 `?kw=` 常驻、跨页高亮清不掉 | #pagefind #search #kw #swup | Pagefind 搜索高亮 / 地址栏改写 | 已验证 | 2026-12-16 |
| LESSON-0009 | `26-1204-换页后焦点残留红框.md` | 换页后 focus-visible 焦点残留红框 | #swup #focus #a11y #focus-visible | 常驻可聚焦元素换页焦点交接 | 已验证 | 2026-12-16 |
| LESSON-0010 | `26-1204-汉堡抽屉多页同id互斥.md` | 常驻/页内抽屉同 id 冲突、点击串动 | #swup #drawer #aria #多页 | 抽屉契约复用 / id 拆分 | 已验证 | 2026-12-16 |
| LESSON-0011 | `26-1217-编辑挂起规则不可执行与批量sed优先.md` | 编辑超时条款不可执行、批量编辑低效/重试循环 | #editing #sed #batch #rework #rule | 批量修改归档/文档 / Edit 失败重试 / 超时条款设定 | 已验证 | 2026-12-17 |
| LESSON-0012 | `26-1217-打印fixed元素逐页重复绘制.md` | 打印 PDF 每页左下角重复出现「跳到主要内容」链接遮挡文字 | #print #pdf #css #fixed #skip-link | 浏览器原生打印/另存 PDF / `position: fixed` 元素隐藏 | 已验证 | 2026-12-17 |
| LESSON-0013 | `26-1218-搜索下拉交互两缺陷.md` | 结果项悬停正文变横线、重新聚焦下拉不重出、hover 背景复用文字色致正文同色消失 | #search #dropdown #css #line-clamp #focusin #pagefind #hover #变量复用 | 搜索下拉样式/交互 / `-webkit-line-clamp` 容器下划线 / focusin+click 双路径 / 文字色变量误作背景 | 已验证 | 2026-12-18 |
| LESSON-0014 | `26-1219-搜索展开动画transform劫持fixed面板包含块.md` | 窄屏搜索再展开下拉闪现小列表再变大，内容相同 | #search #dropdown #css #animation #transform #fixed #containing-block | 含 `position: fixed` 后代的容器做含 transform 的动画 / 断点切 absolute→fixed / 防止固定定位包含块被劫持 | 已验证 | 2026-12-19 |
| LESSON-0015 | `26-1219-抽屉打开仅锁body溢出移动端背景滑动卡顿.md` | 窄屏抽屉打开后背景文章上滑一段即停顿须等重启；四轮收敛：锁根容器(否决)/删overflow(无效)/遮罩pointer-events:none(仍无效)后，剩余差异为「打开态fixed层身份变换+不透明被Safari折叠回逐帧重绘(iOS fixed→absolute降级同步) + 抽屉内overscroll-behavior:contain断链 + overflow-x:hidden令html成scroll container」三叠加；修复=抽屉/遮罩translate3d/translateZ+will-change+backface钉化合成层、窄屏抽屉滚动链overscroll auto、移动端overflow-x clip | #drawer #fixed #compositing #overscroll-behavior #overflow #scroll #iOS #mobile | 排查弹层后背景滚动怪按序：非模态不锁根/视觉遮罩恒pointer-events:none/身份态变换需translate3d+will-change显式钉层/浮层内滚动区iOS不宜contain(桌面保contain) | 已验证 | 2026-12-19 |

## 状态取值

- `已验证`：最近一次验证仍有效
- `待复核`：记录时未完全验证，或环境变化后待确认
- `已失效`：不再适用，但保留以避免重新踩坑