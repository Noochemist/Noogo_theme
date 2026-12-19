# 修复记录

## 问题

搜索结果下拉两处交互缺陷：① 结果项在悬停 / 按压 / 聚焦时正文变成底部横线、文字消失（标题不消失）；② 输入框已有文字时离开再点入，下拉不直接出现，需先敲空格再删除才重出。

- **日期**：2026-12-18

## 现象

- 下拉产生结果后，电脑端鼠标悬停、移动端手指按压结果项，结果正文部分渲染成一条底部横线、正文文字不可见，仅标题正常。
- 键入关键词产生下拉，离开输入框（面板收起）后再点击进入，输入框有值但下拉不出现；敲一个空格再删除（触发 `input` 事件）后结果才重新出现。

## 根因

1. **正文变横线**：全局 `a:hover` 统一在链接上画下划线，其特异性 `(0,1,1)` 高于 `.search-ui__result` 的 `text-decoration: none` `(0,1,0)`；悬停/按压时下划线规则胜出。结果正文容器使用 `-webkit-line-clamp` 截断，Chrome 在线条密布的截断容器内叠加下划线样式，会把下划线渲染为横贯底部的横线并压制文字可见性——文字并非消失，而是被 `line-clamp` + 下划线的组合渲染吞掉。
2. **重聚焦下拉不重出**：收起面板走 `clearResults` 清空内容，再点入时仅 `focusin` 的拦截条件过宽——原拦截为 `ui.classList.contains('is-active')`，会在面板已激活但内容为空的状态下阻断重搜；且点击容器非 input 区域时 `focusin` 可能不触发，仅 `openUi` 会打开一个空面板，视觉上「下拉栏不出现」。

> 追加（2026-12-18 第二轮）：下划线修复后正文文字仍"消失"，经复查发现二级根因——`.search-ui__result:hover` 的背景复用了 `var(--color-fg-soft)`。该变量在设计令牌中同时充当正文 excerpt 文字颜色（`--color-fg-soft: #52606d`，暗色 `#aab4c0`），hover 时背景被填充为与正文完全相同的颜色，文字与背景同色而不可见；标题用 `--color-fg`（更深/更亮）仍与背景有对比，故标题不消失。`var(..., rgba(0,0,0,0.05))` 的 fallback 因变量已定义而从未生效。修复为独立语义令牌 `--color-hover-bg`（亮色 `#f0f2f5` / 暗色 `#222b37`）——hover 背景不再复用前景文字色，背景变量与任何文字色解耦。

## 修复

`HugoMedia/assets/css/features/search.css`：
- `.search-ui__result` 增加 `-webkit-tap-highlight-color: transparent`，去掉移动端触控点击高亮。
- 新增 `a.search-ui__result:hover / :active / :focus { text-decoration: none }`，选择器特异性提升至 `(0,2,1)`，稳定覆盖全局 `a:hover` 下划线，杜绝按压态下划线进入截断容器。
- 第二轮：`.search-ui__result:hover` 背景由 `var(--color-fg-soft, ...)` 改为 `var(--color-hover-bg, rgba(0,0,0,0.05))`，与正文文字色彻底解耦。

`HugoMedia/assets/css/base/variables.css`：
- 新增统一 hover 背景语义令牌 `--color-hover-bg: #f0f2f5`（亮色中性浅灰，供结果项等可点击项 hover 底色使用）。

`HugoMedia/assets/css/features/darkmode.css`：
- 暗色作用域新增 `--color-hover-bg: #222b37`（贴合并略亮于面板 `--color-surface: #161c23` 的中性深灰，保证正文文字在其上仍有足够对比）。

`HugoMedia/assets/js/features/search.js`：
- `onFocusIn` 拦截条件强化为 `ui.classList.contains('is-active') && ui.classList.contains('has-results')`——面板已有实际结果才跳过重搜，面板开着但内容为空时允许重跑。
- `onDocClick` 命中搜索容器分支新增兜底：点击进入且输入已有文字、结果面板被清空时主动 `runSearch(ui)`，覆盖 `focusin` 未触发的场景。
- `runSearch` 增加防重入标志（`ui.dataset.searching`），避免 `focusin` 与 `click` 在同一动作内先后触发并发重复搜索。

## 验证

- `npm run build` 成功；Pagefind 索引正常生成（Indexed 5 languages / 109 pages / 24353 words）。
- 页面实际引用的 hash 版本构建产物（`main.07addcc1…js`、`search.73b9dcf…css`）经逻辑特征验证均含修复：JS 含强化后的 `is-active + has-results` 拦截与 `dataset.searching` 防重入（3 处）；CSS 含 `a.search-ui__result:hover` 覆盖规则与 `tap-highlight`。
- 第二轮构建产物验证：`exampleSite/public/css/features/search.css` 中 `.search-ui__result:hover` 已改引 `--color-hover-bg`，亮/暗两处变量定义均写入（`#f0f2f5` / `#222b37`）。
- 运行中的 `localhost:1313` 服务器提供的 JS/CSS 与构建产物一致，无旧实例缓存。