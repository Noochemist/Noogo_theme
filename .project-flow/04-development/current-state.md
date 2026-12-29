# 当前项目状态

> 更新于：2026-12-28

## 概览

| 项目 | 状态 |
|---|---|
| 当前阶段 | M00 已归档，M01 规划中 |
| 活跃 OpenSpec changes | 无 |
| 后端 | 纯静态站点，无后端 |
| 前端 | Phase 0–3 功能完成，xhs 风格完整接线；其余 5 风格仅 CSS 预置，回退 xhs |

## 进行中

- 待启动：Phase 4 剩余 4 风格模板接线（M01）

## 阻塞项

- 测试总体方案未定（`tests.bak/`、`docs.bak/` 维持备份，暂不采纳）

## 最近完成

- 导航图标三级回退默认占位：`assets/icons/nav/` 新增 `default.svg`（Tabler circle，统一 24×24、`currentColor`、线宽 2 的中性占位图标）；`sidebar-xhs.html` 菜单图标回退由两级扩为三级——先 `icons/nav/{style}/{identifier}.svg`（风格专属）→ 再 `icons/nav/{identifier}.svg`（通用）→ 最后 `icons/nav/default.svg`（默认占位），保证新增无图标菜单项也有统一占位图标、不破坏导航对齐；`hugo.toml` 图标目录注释与 `.prompt` 编码约定同步改三级。构建通过（临时无图标菜单项验证 default.svg 正确内联后移除）。详见 `08-sessions/26-1229/001-导航图标三级回退默认占位.md`
- 首页导航栏新增 7 个菜单项（日记/教程/炼心/读书/画画/筋骨/秘笈，对应 diary/tutorial/noochemistry/reading/art/workout/secret）：`hugo.toml` 追加 7 个 `[[menu.main]]` 条目（weight 70~130，位于 coding(35) 之后）；`assets/icons/nav/` 新增 7 个统一规范图标（24×24、`currentColor`，Tabler book-2/books/book/brush/yoga/yin-yang，其中 `noochemistry.svg` 由 256×256 硬编码 `#E8531F` 修正并放大 1.35 倍、`stroke-width` 降至 1.2，`secret` 取 yin-yang 太极阴阳、`workout` 取 yoga 练功姿态）；六语言 i18n 追加 7 键，按「优先汉字或汉字音译，除非该语言有更合适对词」规则翻译（日「絵画」、韩「튜토리얼」、越「Hướng dẫn」等）。构建通过，首页菜单与图标正常渲染。详见 `08-sessions/26-1228/005-新增7个首页导航菜单项.md`
- 修复面包屑第二级显示复数 `Codings`：`coding/` section 缺 `_index.md`，Hugo 对目录名自动「去尾缀 + 复数化」生成默认 `.Title`/`.LinkTitle`（`coding` → `Codings`），面包屑第二级取 section 页 `.LinkTitle` 故显示复数、与左侧导航（`site.Menus.main` + i18n）不一致；为三语言 `coding/` 目录各补建 `_index.md`（en `Coding` / zh-hans `编程` / lzh `編程`）。构建通过，三语言面包屑第二级与左侧导航一致。详见 `08-sessions/26-1228/004-面包屑第二级来源调研与coding目录补齐.md` 与 `04-development/fix/2026-12-28-面包屑第二级显示复数Codings.md`
- m00-05 change 归档：无封面卡片 5 色循环背景（`card-cover-placeholder` 能力）——浅色主题下无封面文章卡片的文字排版封面按 `.xhs-grid > .xhs-card:nth-child(5n+k)` 纯 CSS 循环 5 色半透明渐变（樱粉/天蓝/杏黄/薄荷绿/粉紫），暗色主题统一深底不循环；循环色规则统一加 `:root:not([data-theme='dark'])` 前缀，与暗色规则在属性选择器层面互斥。详见 `08-sessions/26-1228/003-无封面卡片循环色实现.md`
- 修复文言语言键 `zh-lit` 无效致菜单回退简体：`zh-lit` 非合法 BCP 47 标签（`lit` 为 3 字母、非脚本非区域），Hugo `language.Make("zh-lit")` 返回 Und、翻译文件以 `art-x-zh-lit` 前缀注册与查找键不匹配，i18n 查找落空回退默认语言 zh-hans（自首次添加文言起即存在，非后续改动引入）；改文言标准语言代码 `lzh`（ISO 639-3 Literary Chinese），`i18n/zh-lit.toml`→`lzh.toml`、`content/zh-lit/`→`content/lzh/`、`exampleSite/hugo.toml` 语言配置、`flag.html` 国旗映射、`comments.js` giscus 语言映射同步改 `lzh`。构建通过，lzh 页菜单显示繁体（首頁/文章/關於/編程/項目/合集）、`<html lang="lzh">`。详见 `08-sessions/26-1228/001-文言语言键zh-lit改lzh修复.md` 与 `04-development/fix/2026-12-28-文言语言键zh-lit无效回退简体.md`
- requireFrontMatter 判定改按 title 字段：`has-front-matter.html` 由读原始文件（`os.ReadFile .File.Path` 判 front matter 块）改为 `.Params.title` 非空判定（零 I/O、无需读文件），`list-pages.html` 由 `partialCached` 改回普通 `partial`；「读文章精确但需 I/O vs 读标题零 I/O 但理论可被 cascade 注入 title」的取舍已写入代码注释，接受 cascade 风险。构建通过，临时造样验证仅含 date 无 title 的文章在列表与 RSS 均被过滤、含 title 文章保留。详见 `08-sessions/26-1227/001-requireFrontMatter改按title判定.md`
- 修复模块挂载文章不受 `requireFrontMatter` 过滤：`has-front-matter.html` 读取路径由 `.File.Filename` 改为 `.File.Path`（挂载相对路径，项目根外挂载内容上 `os.ReadFile` 对绝对路径静默读空、被兜底为「有 front matter」故过滤失效），并仅取前 64 字符（`strings.Substr $raw 0 64`）；`list-pages.html` 改以 `.File.Path` 为键的 `partialCached` 跨列表只读一次。构建通过，临时造样验证无 front matter 文章在 RSS 与分节列表均被过滤。详见 `08-sessions/26-1226/009-挂载文章requireFrontMatter过滤失效修复.md` 与 `04-development/fix/2026-12-26-挂载文章requireFrontMatter过滤失效.md`
- 修复视图切换后切语言列表布局闪烁：语言切换为整页导航触发整页刷新，而 `data-view`（网格/列表）是纯客户端状态、服务端不直出，仅由 `view-toggle.js` 在 `DOMContentLoaded` 后恢复，导致首帧先按默认网格（卡片）渲染再切回列表形成 FOUC 闪烁；在 `head.html` 的 `<head>` 中、viewport meta 之后插入同步内联脚本，早于首帧渲染从 `localStorage`（键 `hugomedia-view`）恢复 `data-view`。构建通过、输出 HTML 的 `<head>` 内联脚本位于 CSS 之前验证通过。详见 `08-sessions/26-1226/008-视图切换语言后列表布局闪烁修复.md` 与 `04-development/fix/2026-12-26-视图切换语言后列表布局闪烁修复.md`
- pin_all 全语言置顶徽标与 pin 本语言置顶徽标视觉区分 + 术语表清理：pin_all 徽标背景改紫色（#8B5CF6 75% 透明）与 pin 品牌红区分，`pin-value.html` 新增 `all` 字段、`card-xhs.html` 追加 `xhs-pin--all` 修饰类、`xhs.css` 新增紫色背景规则；`glossary.md` 删除项目自造术语（置顶/pin/pin_all 等 8 条）、仅保留公共与技术术语、新增「徽标/Badge」。详见 `08-sessions/26-1226/007-pin_all置顶徽标视觉区分与术语表清理.md`
- 修复 `pin` / `pin_all` 置顶排序失效：Hugo `sort` 对 dict 键名 `value` 静默忽略导致置顶段不排序，`list-pages.html` 置顶段排序键由 `value` 改为 `v`；归档 change 与主规格补入「pin 与 pin_all 共同排序不分层」场景（pin 2、pin_all 3、pin 5 → 2/3/5），示例站中文首页三篇置顶文章按 2/3/5 顺序渲染验证通过。详见 `08-sessions/26-1226/006-pin与pin_all共同排序修复.md`
- m00-04 追加 `pin_all` 跨语言置顶 + 配置注释风格修正：新增 `content/pin-value.html` 统一计算有效置顶值（`pin_all` 经 `.AllTranslations` 使各语言关联文章一并置顶，值语义同 `pin`、越小越靠前，有效值取本页 `pin` 与各语言关联文章 `pin_all` 的最小值），列表页排序与卡片徽标共用该 partial、复用 `pinned` i18n 键；`hugo.toml` / `exampleSite/hugo.toml` 的 `requireFrontMatter` 移至 `[params.features]` 最顶端并改为行尾注释，`pin` / `pin_all` 示例由 Toml 格式改为 YAML 格式。构建通过、六语言关联文章置顶实测通过。详见 `08-sessions/26-1226/003-追加pin_all跨语言置顶与配置注释风格修正.md`
- m00-04 change 归档 + 置顶徽标 i18n 细化：文章置顶（`pin`，值越小排序越靠前，声明者整体排前并展示卡片右上角徽标）+ 强制 front matter（`requireFrontMatter`，为 true 时列表页与 RSS 忽略无 front matter 文章）；置顶徽标仅保留 Lucide `pin` 图标（无文字）、半透明品牌色背景，可读文本 aria-label / title 经 i18n 键 `pinned` 提供（zh-hans/zh-lit/en/ja/ko/vi 六语言齐全）。详见 `08-sessions/26-1225/001-propose-apply-archive-m00-04-article-pin-require-frontmatter.md` 与 `08-sessions/26-1226/002-置顶徽标i18n化与m00-04重新apply.md`
- npm 依赖安装目录迁移：从主题根 `HugoMedia/` 迁至站点根（`exampleSite/` 及用户实际网站根）。`HugoMedia/package.json` 与 `package-lock.json` 删除，依赖清单与 `build`/`dev`/`search` 脚本迁入 `HugoMedia/exampleSite/package.json`（脚本去掉 `cd exampleSite` 前缀、删除 test 命令）；`exampleSite/hugo.toml` 的 `allowread` 收敛为 `['.']`；主题 `hugo.toml` 安全注释、README 安装/快速开始/搜索章节、架构与编码约定同步更新；`pagefind.yml` 位置不变。详见 `08-sessions/26-1223/002-npm依赖目录迁移与归档.md`

- 修复无限滚动分页两处剩余交互缺陷：① 上滑加载下一页后新页有时被钉到页底——`loadNext` 收尾 `finishPull({ soft: true })` 交回落动画自然归零，动画每帧 `keepPinned` 把视口钉到文档底部，新增内容就位文档变高后视口被钉到「新文档底部」；修复为硬收拢 `finishPull()` 取消动画、空白区归零，新页始终从开头出现。② 上下页按钮换页后页首被顶部悬浮导航栏遮挡——`scrollToPageStart` 直接用 `pageStarts` 文档绝对坐标滚动未预留顶栏高度；新增 `stickyHeaderOffset()`（实测 `[data-floating-nav]` 盒高 + 1rem）并在滚动目标中减去，首卡落在顶栏下方。详见 `08-sessions/26-1220/002-上滑加载新页位置漂移与页首被顶栏遮挡修复.md`
- 修复无限滚动分页跳转最后一处视觉小瑕疵：输入页码点「跳转」时输入框数字先蹦回当前页再变目标页（`bindJump` 的 `input.blur` 无条件 `refreshControls` 回写所致）——blur 检测到 `jumpIntended` 跳转意图即跳过控件刷新、交由 go() 一次性落定。详见 `08-sessions/26-1220/001-分页跳转输入框视觉闪跳修复与归档.md`
- 修复无限滚动分页两剩余缺陷：① `infiniteScroll=true` 点击上一页/下一页视口不滚动到目标页——新增 `pageStarts` 页起点坐标表与 `scrollToPageStart` 平滑定位（按钮路径 `viaButton:true` 显式定位、`shiftCurrent` 平移后定位并重置 `prevArmed`）；② `infiniteScroll=false` 输入页码跳转无响应——新建 `pagination-jump.js` 常驻无条件挂载的 `submit` 委托原生导航（`data-jump-handled` 标记让位互斥）。详见 `08-sessions/26-1219/004-分页按钮视口定位与跳转兜底修复.md`
- 修复双向无限滚动分页控件系列缺陷（双向冷窗/输入脏态/±1 语义/骨架迁常驻 CSS）+ 开关关闭时分页条排版，CDP 两态实测通过。详见 `08-sessions/26-1219/003-无限滚动分页修复与开关排版验证.md`
- Phase 0–3 全部功能迭代（30+ 轮，2026-11-18 ~ 2026-12-06，详见 `research.implement.md`）
- m00-02 change 归档：PageFind 站点输出目录改为 CLI `--site` 注入（移除 pagefind.yml `site` 键、构建脚本显式传参、README 更新三方接入指引，apply 5/5 并通过构建/第三方模拟验证）
- 修复打印 PDF 缺陷：隐藏分页后逐页重复绘制的「跳到主要内容」跳转链接（`print.css` @media print 隐藏列表补入 `.skip-link`）
- m00-01 补充小功能 change 归档：分享卡片「更多」按钮改「下载」并用浏览器原生打印生成文字型 PDF（`m00-01-article-pdf-download`，share-card 能力规格并入主规格 `openspec/specs/share-card/`）
- `.project-flow/` + `openspec/` 双管理机制初始化（commit `3458ef3`）
- swup 疑难经验同步至 `agent_lessons/` 并登记索引（10 条）
- m00 基线 change 建立：`openspec/changes/m00-hugomedia-baseline/`（7 个能力规格，`openspec validate` 通过）