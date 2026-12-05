/* Phase 3 · features/prevnext.js — 文章页上下篇导航交互（电话/窄屏：命中中央区域切换 UI 显隐）
   常驻模块（body 级类 + document 委托，不依赖容器内 DOM 存活）：
   · 窄屏（≤768px）点击正文中央区域（非交互元素、非选择文本）
     → 切换 body.chrome-hidden：CSS 负责隐藏/显示 上下篇箭头 + 顶部导航 + 底部 Footer
   · 箭头/顶栏/页脚/抽屉/链接/按钮等交互元素上的点击不触发切换
   · SPA 内容替换后重置为显示态（theme:content-replaced）
   宽屏不做任何事（上下篇按钮正常可点击，不隐藏 UI）。 */
const toggleBody = (on) => document.body.classList.toggle('chrome-hidden', on);
const NARROW = '(max-width: 768px)';

/** 交互元素：点击它们不切换显隐（自身需要维持可点性/被各自关闭逻辑接管）。 */
const INTERACTIVE =
  'a, button, [role="button"], input, select, textarea, label, ' +
  'header[data-floating-nav], footer, .page-prevnext__link, .xhs-sidenav';

const onClick = (e) => {
  if (!window.matchMedia(NARROW).matches) return;             // 仅窄屏交互
  const nav = document.querySelector('.page-prevnext');
  if (!nav) return;                                          // 仅文章页（本模块 DOM 在场）切换
  if (!(e.target instanceof Element)) return;
  if (e.target.closest(INTERACTIVE)) return;                  // 交互元素不切换
  // 拖选文本过程中不触发（选择结束时浏览器会再派发一次 null 选择点击）
  const sel = window.getSelection && window.getSelection();
  if (sel && String(sel).length) return;
  if (document.body.classList.contains('nav-drawer-open')) return; // 抽屉打开中
  if (document.body.classList.contains('search-open')) return;     // 搜索展开中
  toggleBody(!document.body.classList.contains('chrome-hidden'));
};

let bound = false;
let onReplaced = null;

/** 唯一入口：一次性全局绑定（幂等）；换页后由 initOnce 保持常驻。 */
export function init() {
  if (bound) return;
  bound = true;
  document.addEventListener('click', onClick);
  onReplaced = () => toggleBody(false);                        // 换页总是先显示 UI
  document.addEventListener('theme:content-replaced', onReplaced);
}

/** SPA 离开时清理（当前未接别的框架路由，保留接口位）。 */
export function destroy() {
  if (!bound) return;
  bound = false;
  document.removeEventListener('click', onClick);
  if (onReplaced) document.removeEventListener('theme:content-replaced', onReplaced);
  onReplaced = null;
  toggleBody(false);
}