# 重要变更索引

> 更新于：2026-12-20

| 日期 | 变更 | 类型 | 关联 |
|---|---|---|---|
| 2026-12-20 | 修复无限滚动分页跳转最后一处视觉小瑕疵：当前页输入目标页码点「跳转」时输入框数字先蹦回当前页再变目标页——`bindJump` 的 `input.blur` 无条件调用 `refreshControls`，blur 时 `activeElement` 已不在输入框，被按当前页回写 `input.value`，随后 go() 才消费 `pendingJumpValue` 落定目标页（「先显旧、再显新」）；修复为 blur 检测到 `jumpIntended` 跳转意图（pointerdown 恒先于 blur）即跳过 `refreshControls`，交由 go() 一次性落定 | 修复 | `HugoMedia/assets/js/features/infinite.js` |
| 2026-12-19 | 修复无限滚动分页两剩余缺陷：① `infiniteScroll=true` 点击上一页/下一页 URL 正常增减但视口不滚动到目标页（目标页已叠加载时 `shiftCurrent` 仅平移页码不移动视口；未叠加载按钮路径复用手势「保持阅读位置」锚点补偿）——新增 `state.pageStarts` 页起点坐标表（文档绝对坐标记录各已叠页码首卡位置）+ `scrollToPageStart` 平滑定位；按钮路径 `viaButton:true` 跳过锚点补偿直接定位目标页首卡，`shiftCurrent` 平移后定位并重置 `prevArmed` 防平滑定位滑过顶部触发区连带追加载前页；② `infiniteScroll=false` 输入页码跳转按钮无响应（跳转接管全在按开关条件加载的 `infinite.js` 内，开关关闭模块不存在，`<form>` 无 `action` 提交原地刷新）——新建 `pagination-jump.js` 常驻无条件挂载的 `submit` 委托，按 `data-page-urls` 计算目标 URL 后 `window.location.assign` 原生导航；`infinite.js` 接管时打 `data-jump-handled` 标记兜底让位。另还原上一会话验证遗留的主题 `spa=false`/exampleSite 注释化 `infiniteScroll` 至 HEAD 基线 | 修复 | `HugoMedia/assets/js/features/infinite.js`、`HugoMedia/assets/js/features/pagination-jump.js`、`HugoMedia/assets/js/features/index.js`、`HugoMedia/hugo.toml`、`HugoMedia/exampleSite/hugo.toml` |
| 2026-12-19 | 修复双向无限滚动分页控件系列缺陷（用户两轮拒后从 HEAD 重查）：① `infiniteScroll=true` 时上一页/下一页页码乱跳、跳转按钮失效——四层根因：swup v4 委托不查 `defaultPrevented` 致「就地加载+整页替换」双重加载；加载上一页仅单向冷窗且未解除顶部触发臂致滚动补偿自动连退多页；控件刷新无条件回写输入框致跳转读到的恒是当前页；±1 按钮复用滚动手势远端指针致叠加载后跨档跳变。修复：`data-no-swup`+`stopPropagation` 双保险；`prevCommittedAt` 双向冷窗+`loadPrev` 解除 `prevArmed`；`pageInputDirty` 脏态+`jumpPending` 防重；按钮按「当前页码±1」从 `data-page-urls` 解析、`stackedPages` 已叠仅平移；② `infiniteScroll=false` 时分页条排版崩溃（分页条骨架误落在仅开关加载的 `infinite.css`）——骨架迁入始终打包的 `responsive.css`，变量用使用处 fallback、`infinite.css` 仅留功能专属样式。CDP 无头浏览器两态实测通过 | 修复 | `HugoMedia/assets/js/features/infinite.js`、`HugoMedia/assets/css/features/responsive.css`、`HugoMedia/assets/css/features/infinite.css`、`HugoMedia/layouts/_partials/pagination.html`、`HugoMedia/layouts/_partials/head/js.html` |
| 2026-12-19 | 修复窄屏抽屉打开后背景文章上滑停顿（最终根因·四轮收敛）：前三轮（锁 html 根 → 删全部 overflow 锁定 → 遮罩恒 `pointer-events:none` 降级纯视觉）均未消除；实际差异收敛于「抽屉打开态新增两块可见 fixed 合成层（`translateX(0)`/`opacity:1` 被 Safari 折叠回逐帧重绘、触发 fixed 降级同步）+ 抽屉内 `.toc-frame-scroll` 的 `overscroll-behavior:contain` 断链 + 窄屏 `overflow-x:hidden` 令 html 成为 scroll container」，三者叠加致 iOS 触摸滚动链间歇重建对齐、上滑一段即止。修复：抽屉/遮罩加 `translate3d(0,0,0)`/`translateZ(0)`+`backface-visibility`+`will-change` 钉化合成层，窄屏抽屉滚动链 `overscroll-behavior:auto`，移动端 `overflow-x` 改 `clip`（`@supports` 回退 `hidden`） | 修复 | `HugoMedia/assets/css/styles/xhs.css` |
| 2026-12-19 | 修复窄屏搜索下拉弹出闪现小列表：`xhs-search-in` 展开动画含 `transform: translateY`，动画期间祖先 non-none transform 将 `position: fixed` 的结果面板包裹块劫持为搜索框盒子，动画结束跳回视口定位形成「小列表闪现再变大」；移除 keyframes 中 transform 仅保留 opacity 渐显 | 修复 | `HugoMedia/assets/css/styles/xhs.css` |
| 2026-12-18 | 补齐搜索下拉正文消失二级根因：`.search-ui__result:hover` 背景复用正文文字色令牌 `--color-fg-soft`，hover 时背景与正文同色；新增独立语义令牌 `--color-hover-bg`（亮 `#f0f2f5` / 暗 `#222b37`）并切换引用，背景与文字颜色解耦 | 修复 | `HugoMedia/assets/css/features/search.css`、`HugoMedia/assets/css/base/variables.css`、`HugoMedia/assets/css/features/darkmode.css` |
| 2026-12-18 | 修复搜索下拉两项交互缺陷：结果项悬停/按压正文变底部横线（全局 `a:hover` 下划线特异性 `(0,1,1)` 压过 `.search-ui__result` 的 `text-decoration:none`，`-webkit-line-clamp` 容器叠加下划线触发 Chrome 横线吞字渲染）；重聚焦输入框下拉不重出（`focusin` 拦截门槛过宽 + 点击容器周边无兜底）。以 `a.search-ui__result:hover/:active/:focus` 提权覆盖下划线并去触控高亮，强化 `is-active && has-results` 拦截、`onDocClick` 空面板兜底重搜、`runSearch` 防重入 | 修复 | `HugoMedia/assets/css/features/search.css`、`HugoMedia/assets/js/features/search.js` |
| 2026-12-18 | 归档 change `m00-02-pagefind-cli-config`（PageFind 站点目录改 CLI `--site` 注入：移除 pagefind.yml `site` 键、构建脚本显式传参、README 三方接入指引更新，apply 5/5，search 能力规格并入主规格 `openspec/specs/search/`） | 工具 | `openspec/changes/archive/2026-12-18-m00-02-pagefind-cli-config/` |
| 2026-12-18 | PageFind 配置机制调整：主题 pagefind.yml 移除 `site` 路径，站点输出目录经命令行 `--site` 注入（submodule 更新不再覆盖站点侧配置） | 重构 | `HugoMedia/pagefind.yml`、`HugoMedia/package.json`、`HugoMedia/README.md` |
| 2026-12-17 | 修复打印 PDF 每页页角「跳到主要内容」跳转链接遮挡正文（`.skip-link` 为 `position: fixed`，分页时逐页重复绘制；`print.css` 隐藏列表补入该选择器） | 功能 | `HugoMedia/assets/css/features/print.css` |
| 2026-12-17 | 归档补充小功能 change `m00-01-article-pdf-download`（分享卡片下载按钮 + 浏览器原生打印 PDF，apply 8/8，share-card 能力规格并入主规格 `openspec/specs/share-card/`） | 工具 | `openspec/changes/archive/2026-12-17-m00-01-article-pdf-download/` |
| 2026-12-16 | 归档基线 change `m00-hugomedia-baseline`（apply 13/13，7 能力规格并入主规格 `openspec/specs/`） | 工具 | `openspec/changes/archive/2026-12-16-m00-hugomedia-baseline/` |
| 2026-12-16 | swup 疑难经验全部登记 `agent_lessons/ls-index.md`（10 条） | 文档 | `.project-flow/agent_lessons/` |
| 2026-12-16 | 建立首个基线 change `m00-hugomedia-baseline`（7 能力规格） | 工具 | `openspec/changes/m00-hugomedia-baseline/` |
| 2026-12-16 | 建立 `.project-flow/` + `openspec/` 双管理机制，回填全局规划 | 工具 | commit `3458ef3` |
| 2026-12-16 | 归档规则调整：会话存档改为原始问答记录 | 文档 | `AGENTS.md` §4.1 |
| 2026-11-18 ~ 2026-12-06 | Phase 0–3 迭代：基础设施、SPA、多语言、搜索、无限滚动、评论、公式图表（30+ 轮） | 功能 | `.prompt/scheming/research.implement.md` |

## 维护说明

类型包括：功能 / 修复 / 重构 / 测试 / 工具 / 文档。