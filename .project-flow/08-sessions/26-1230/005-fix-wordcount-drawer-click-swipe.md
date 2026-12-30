---
session_id: "005-fix-wordcount-drawer-click-swipe"
project_root: "/Users/schore/zscodes/Noogo_theme"
agent: "DeepSeek-V4-Pro"
git_branch: "main"
git_commit: "c4c7221"
changes: []
---

# 修正文章字数统计与窄屏抽屉点击拦截/左滑收起

> 本轮会话记录：修复文章字数统计严重偏低（根因 Hugo 内置 `.WordCount` 按空格分词、CJK 无空格整段仅计 1 词），并在窄屏汉堡抽屉打开时拦截抽屉外文章卡片链接点击（只收抽屉、不误触进入文章页），同时为列表页主导航抽屉与文章页目录抽屉新增左滑收起手势，保留原有上下滚动。

- **时间**：2026-12-30
- **模型**：DeepSeek-V4-Pro
- **耗时**：约 40 分钟

### 用户输入

1. "目前文章字数统计错误，分析原因并更正。"
2. "首页和Section页面，窄屏模式下，打开左侧汉堡菜单时，点击右侧文章列表页面，动作是收起汉堡菜单。但是，由于文章列表页面都是文章卡片链接，会很容易误触进入文章页面，此时应当将这些链接禁止，以便更好地收起汉堡菜单。"
3. "同时注意上下滑动的时候，仍然是可以滑动文章页面，这是已经调好的功能。"
4. "同时增加向左滑收起汉堡菜单的能力。"
5. "与之对应，在文章页面，打开汉堡目录的时候，增加左滑收起目录的功能。"
6. "实现这些修复，记录归档会话。"

### 模型输出

- **字数统计根因**：当前模板直接使用 Hugo 内置 `.WordCount`，该字段按空格分词统计；CJK（中日韩）无空格导致整段只算 1 词，字数严重低估。实测同一篇 code-optimization 中文版仅 79 字、英文版 296 字。改用专门面向 CJK 的 `.FuzzyWordCount`（CJK 按单字、空格分隔语言按词）统计；内置 `.ReadingTime` 依赖 `.WordCount` 同样失真，故改按 Hugo 内置固定读速 265 字/分自行向上取整计算阅读分钟，不再依赖 `.ReadingTime`。
  - `reading.html`（文章阅读栏）：`.WordCount` → `.FuzzyWordCount`，`$minutes := div (add $words 264) 265`；顶部注释说明 `.WordCount` 分词失真与读速口径。
  - `card-xhs.html`（文章卡片封面 meta）：同步 `.WordCount` → `.FuzzyWordCount`、`.ReadingTime` → 自算 `$minutes`，与 reading.html 口径一致。
- **抽屉外点击拦截（误触防护）**：swup v4 全局点击委托挂在 document 冒泡阶段且不检查 `defaultPrevented`，仅 `preventDefault` 仍会冒泡到 swup 触发 SPA 整页导航（误触进入文章页）。故在 document **捕获阶段**新增 `onClickCapture`：抽屉打开时，命中抽屉外的 `a[href]` 就地 `preventDefault()` + `stopPropagation()` 终结传播、仅收抽屉；顶栏开关（深色/语言/视图/搜索/抽屉按钮）与抽屉内点击交冒泡阶段正常处理，不吞其自身功能。
- **左滑收抽屉手势**：新增 `onSwipeStart`/`onSwipeEnd`（`pointerdown`/`pointerup`/`pointercancel`，多指仅取主指针）。手势须在抽屉面板 `.xhs-sidenav` 上起势；结束时按起止净位移判定，`dx < -40px` 且横向位移 > 纵向位移 ×1.2 才判左滑收抽屉——纵向滚动不触发。列表页主导航抽屉（`#xhs-sidenav-main`）与文章页目录抽屉（`#xhs-sidenav`）共用 `.xhs-sidenav` 类与 `nav-drawer-open` 开关、不会同时存在，一处手势即双场景通用。
- **保留竖向滚动**：`xhs.css` 窄屏 `.xhs-sidenav` 增加 `touch-action: pan-y`——竖向平移交浏览器原生滚动（pan-y），横向位移保留给 pointer 事件判定，避免浏览器抢走横向手势触发 `pointercancel` 中断左滑；原有上下滑动不受影响。
- `topbar.js` 的 `init`/`cleanup` 同步注册/移除上述捕获点击与三个 pointer 监听，swup 内容替换后仍常驻（顶层 document 委托不随容器重建）。

### 改动文件

- `HugoMedia/layouts/_partials/features/reading.html`（`.WordCount` → `.FuzzyWordCount`，读速 265 字/分自算分钟）
- `HugoMedia/layouts/_partials/cards/card-xhs.html`（卡片 meta 同步 `.FuzzyWordCount` 与自算分钟）
- `HugoMedia/assets/js/features/topbar.js`（捕获阶段点击拦截 `onClickCapture` + 左滑手势 `onSwipeStart`/`onSwipeEnd` + init/cleanup 注册移除）
- `HugoMedia/assets/css/styles/xhs.css`（窄屏 `.xhs-sidenav` 加 `touch-action: pan-y` 保留竖向滚动）

### 验证结果

- `hugo --source HugoMedia/exampleSite --gc --minify` 整站构建成功（六语种无报错）。
- 构建产物中文章阅读栏 `post-reading` 字数恢复正常：`swup-hugo` 1300 字、`git-pull-request-workflow` 1400 字、短篇 `joke-01` 100 字等，不再出现中文整段仅 79 字的低估。
- `topbar.js` 无 TS/ESLint 诊断（此前 `onSwipeStart`/`onSwipeEnd` 与模块变量重名已改为 `onDocSwipeStart`/`onDocSwipeEnd` 消除）。
- 点击拦截与左滑手势逻辑为纯前端事件层变更，构建产物正常生成、无编译错误；真机触控交互（点卡片只收抽屉、左滑收抽屉、上下滚动保留）依赖浏览器环境，未能自动化实测，留待用户在真机/响应式模式确认。

### 遗留问题

- 左滑收起与点击拦截的真实触控手感（是否误判、swup 是否仍被触发）需真机或浏览器响应式模式人工确认；逻辑已按捕获阶段 `stopPropagation` + 位移/比例阈值收敛，未发现静态可判缺陷。

### 下一步

- 待用户真机验证窄屏三点行为：点右侧文章卡片仅收抽屉不跳转、左滑收抽屉、上下滑动文章页保持正常；确认后按需提交本批改动。