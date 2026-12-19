# 修复记录

## 问题

窄屏（≤600px，搜索折叠为放大镜）下重复打开搜索下拉时出现闪现：搜索栏已有文字、回到文章页后下拉收起，再次点击搜索按钮弹出下拉列表，会先闪现一个较小的列表（尺寸比正常小），随即消失并留下正常大小的下拉列表，两份列表内容一致；宽屏模式无此问题。

- **日期**：2026-12-19

## 现象

- 触发路径：窄屏 → 汉堡抽屉模式 → 搜索栏输入文字 → 回到文章页（下拉收起）→ 再次点击搜索按钮展开搜索 → 下拉列表弹出瞬间闪现一个小尺寸列表，然后跳变为正常大小的列表。
- 宽屏（>600px）无闪现。

## 根因

CSS `transform` 对 `position: fixed` 包含块的劫持：

1. 窄屏断点 `@media (max-width: 600px)` 下，`.search-ui__results` 为 `position: fixed`（见 `HugoMedia/assets/css/features/search.css`）。
2. 窄屏搜索展开动画挂在 `body.search-open .xhs-search` 上，`@keyframes xhs-search-in` 包含 `transform: translateY(2px) → translateY(0)`。
3. 动画执行的 0.4s 期间，祖先 `.xhs-search` 存在 non-none `transform` —— 按 CSS 规范，存在变换的祖先会成为 `position: fixed` 后代的包含块，`fixed` 面板被劫持为相对该搜索框盒子定位，尺寸/位置随搜索框约束（视觉上成为"小列表"）。
4. 动画结束（`transform` 计算值回到 `none`）后，包含块恢复为视口，`fixed` 面板跳回视口全宽定位——"小列表"瞬间变为"正常列表"，即闪现。
5. 宽屏 `.search-ui__results` 是 `position: absolute`（相对 `.search-ui` 定位），且宽屏没有该折叠展开动画，故无此问题。

## 修复

`HugoMedia/assets/css/styles/xhs.css`：
- `@keyframes xhs-search-in` 仅保留 `opacity` 渐显，删除 `transform: translateY(2px) → translateY(0)` 两行。
- 展开动画期间祖先不再产生 non-none transform，`fixed` 面板始终以视口为包含块，定位稳定不跳变。
- 注释说明约束：该 keyframes 只允许改 opacity，禁止加入 transform，防止回归。

视觉效果仅损失 2px 的上浮位移，淡入体验不变，视觉几乎无感知。

## 验证

- `npm run build` 成功；Pagefind 索引正常生成（Indexed 5 languages / 109 pages / 24353 words）。
- 逻辑特征验证：`exampleSite/public/css/styles/xhs.css` 中 `@keyframes xhs-search-in` 已无 `transform` 声明，仅剩 opacity 渐显。
- 窄屏重复「已有文字 → 收起 → 再展开」不再出现小列表闪现。