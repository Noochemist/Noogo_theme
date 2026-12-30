---
session_id: "006-fix-drawer-swipe-anywhere-tap-highlight"
project_root: "/Users/schore/zscodes/Noogo_theme"
agent: "DeepSeek-V4-Pro"
git_branch: "main"
git_commit: "c4c7221"
changes: []
---

# 修正抽屉左滑收起灵敏度与触屏按压/边框残留高亮

> 本轮会话记录：承接 005 的左滑收抽屉与点击拦截，修复三处触屏体验缺陷——文章页左滑收起只在抽屉面板附近才生效（灵敏度低）、点击文章卡片时残留原生 tap 高亮、左滑收起后汉堡按钮残留品牌色边框高亮。

- **时间**：2026-12-30
- **模型**：DeepSeek-V4-Pro
- **耗时**：约 25 分钟

### 用户输入

1. "手机端文章页面，左滑收起汉堡目录菜单，需要从非常靠近菜单栏的右边左滑，体验上不灵敏。而首页收起菜单在任何位置都行。"
2. "手机端，首页，汉堡导航栏打开时，点击右侧文章列表页面部分可以正常收起，但是文章卡片还是会有一个激活的高亮，这个应该也去掉。"
3. "手机端首页和文章页面，左滑收起，汉堡图标会残留边框高亮，这个应该取消。点击页面收起时不存在残留边框。"

### 模型输出

- **问题 1（左滑灵敏度）根因**：005 的左滑手势限定须在抽屉面板 `.xhs-sidenav` 上起势，且只有抽屉自身声明 `touch-action: pan-y`。列表页抽屉宽 `min(17rem,84vw)` 几乎铺满窄屏，故「任何位置」大多落在抽屉命中区；文章页目录抽屉等宽，但正文区仍有大片可视区域，触摸落在正文区时其默认 `touch-action:auto` 会让浏览器把横向手势当作原生横向滚动抢走并触发 `pointercancel`，左滑判定中断、须在抽屉边缘起势才灵敏。
  **修复**：① `topbar.js` 的 `onSwipeStart` 去掉 `closest(SEL_SIDENAV)` 限制，改为抽屉打开态页面任意位置起势；② `xhs.css` 在抽屉打开态给 `body` 加 `touch-action: pan-y`——竖向滚动仍交浏览器原生处理（上下滑动不受影响），横向位移统一保留给 pointer 手势判定；③ `onSwipeEnd` 对 `pointercancel`（浏览器接管手势，坐标归 0）仅复位不判左滑，避免把竖向滚动误判为大幅左滑。
- **问题 2（卡片 tap 高亮）根因**：005 的点击拦截在捕获阶段只处理 `click`，但移动端点按在 `pointerdown` 阶段即触发浏览器原生 tap 高亮闪烁，与「只收抽屉」语义不符。
  **修复**：`xhs.css` 增加 `body.nav-drawer-open .xhs-card { -webkit-tap-highlight-color: transparent }`，仅抽屉打开态关闭卡片原生 tap 高亮，不影响正常浏览的按压反馈。
- **问题 3（汉堡边框残留）根因**：汉堡按钮品牌色边框来自 `.xhs-menu-btn:hover` 与 `.xhs-menu-btn[aria-expanded='true']` 两条。触屏点按会「粘住」`:hover`：左滑收起后 `aria-expanded` 虽已复位，但按钮仍残留 `:hover` 边框；点击页面收起时因点按转移到页面、`:hover` 自然清除，故无残留。
  **修复**：将 `:hover` 分支包进 `@media (hover:hover) and (pointer:fine)`，仅真实悬停设备（鼠标）生效，屏蔽触屏粘滞 hover；`[aria-expanded='true']` 无条件保留（正确反映打开态、关闭时随 `syncDrawerAria` 复位）。

### 改动文件

- `HugoMedia/assets/js/features/topbar.js`（`onSwipeStart` 去抽屉限制、`onSwipeEnd` 区分 `pointercancel` 仅复位）
- `HugoMedia/assets/css/styles/xhs.css`（`body.nav-drawer-open{touch-action:pan-y}`、`body.nav-drawer-open .xhs-card` 关 tap 高亮、`.xhs-menu-btn:hover` 移入 `@media(hover:hover) and (pointer:fine)`）

### 验证结果

- `hugo --source HugoMedia/exampleSite --gc --minify` 整站构建成功（六语种无报错）。
- 构建产物确认：`css/styles/xhs.*.css` 含 `touch-action:pan-y`、`-webkit-tap-highlight-color:transparent`、`hover:hover` 三处新规则；`js/main.*.js` 含 `pointercancel` 处理。
- `topbar.js` 无 TS/ESLint 诊断（`SEL_SIDENAV` 仍被 `onClick`/`onClickCapture` 引用，无未用变量）。

### 遗留问题

- 左滑灵敏度、卡片 tap 高亮去除、汉堡边框残留去除三处均为真机触控行为，需真机或浏览器响应式模式人工确认；逻辑已按 touch-action 扩展 + pointercancel 复位 + hover 媒体查询收敛，未发现静态可判缺陷。

### 下一步

- 待用户真机验证：文章页任意位置左滑可收起目录、点卡片无按压高亮、左滑收起后汉堡无边框残留；确认后按需提交本批改动。