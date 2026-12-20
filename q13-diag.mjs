/* q13-diag.mjs —— 场景B：上滑刷到 page/4 后输入5跳转，观察是否减1 */
import { spawn } from 'node:child_process';
import { rmSync, mkdirSync } from 'node:fs';

const USER_DIR = '/tmp/q13-chrome';
const PORT = 9567;
const BASE = 'http://127.0.0.1:1313/categories/%E6%B1%89%E8%AF%AD';

try { rmSync(USER_DIR, { recursive: true, force: true }); } catch {}
mkdirSync(USER_DIR, { recursive: true });

const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
  `--remote-debugging-port=${PORT}`, `--user-data-dir=${USER_DIR}`,
  '--headless=new', '--no-first-run', '--disable-gpu',
  '--window-size=1280,2400', 'about:blank',
], { stdio: 'ignore', detached: true });
process.on('exit', () => { try { chrome.kill(); } catch {} });

const wait = (ms) => new Promise(r => setTimeout(r, ms));
async function getWsUrl() {
  for (let i = 0; i < 40; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
      const page = list.find(t => t.type === 'page');
      if (page) return page.webSocketDebuggerUrl;
    } catch {}
    await wait(250);
  }
  throw new Error('CDP not up');
}
const ws = new WebSocket(await getWsUrl());
await new Promise((res, rej) => { ws.addEventListener('open', res); ws.addEventListener('error', rej); });
let id = 0;
const pending = new Map();
const logs = [];
ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id) { const p = pending.get(m.id); if (p) { pending.delete(m.id); m.error ? p.reject(new Error(m.error.message)) : p.resolve(m.result); } }
  else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'log') {
    const txt = m.params.args.map(a => a.value ?? a.description ?? '').join(' ');
    if (txt.includes('[Q13]')) logs.push(txt);
  }
});
const send = (method, params = {}) => {
  const mid = ++id;
  return new Promise((resolve, reject) => { pending.set(mid, { resolve, reject }); ws.send(JSON.stringify({ id: mid, method, params })); });
};
const ev = async (expr) => {
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) return { __exc: (r.exceptionDetails.exception?.description || r.exceptionDetails.text || 'exc') };
  return r.result.value;
};
const dumpLogs = (tag) => {
  const arr = logs.splice(0);
  if (arr.length) { console.log(`  [${tag} events]`); for (const l of arr) console.log('    ' + l); }
};
const snap = async (label) => {
  const s = await ev(`(() => {
    const p = document.querySelector('[data-infinite-pagination]');
    if (!p) return { path: location.pathname, err: 'no pagination' };
    const input = p.querySelector('[data-infinite-page-input]');
    return { path: location.pathname, current: p.getAttribute('data-current-page'), input: input && input.value, scrollY: Math.round(window.scrollY) };
  })()`);
  console.log(`### ${label}  ${s.path} | current=${s.current} | input="${s.input}" | scrollY=${s.scrollY}`);
  dumpLogs(label);
  return s;
};
const clickAt = async (sel) => {
  const pt = await ev(`(() => { const el = document.querySelector(${JSON.stringify(sel)});
    if (!el) return null; el.scrollIntoView({ block: 'center' });
    const r = el.getBoundingClientRect();
    return { x: Math.round(r.x + r.width/2), y: Math.round(r.y + r.height/2) }; })()`);
  if (!pt) return false;
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: pt.x, y: pt.y, button: 'left', clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: pt.x, y: pt.y, button: 'left', clickCount: 1 });
  return true;
};
const typeKey = async (ch, vk) => {
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: ch, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk });
  await send('Input.dispatchKeyEvent', { type: 'char', key: ch, text: ch });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: ch, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk });
};
const wheelUp = async (dy, n = 1) => {
  for (let i = 0; i < n; i++) {
    await send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 640, y: 1200, deltaX: 0, deltaY: dy });
    await wait(60);
  }
};

await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
await send('Page.navigate', { url: `${BASE}/page/2/` });
let ready = false;
for (let i = 0; i < 40 && !ready; i++) {
  await wait(500);
  ready = await ev(`!!(document.querySelector('[data-infinite-pagination]') && window.__HUGO_THEME__?.infiniteScroll)`);
}
if (!ready) { console.error('未就绪'); process.exit(1); }
console.log('页面就绪');

await ev(`(() => {
  const log = (s) => { try { console.log('[Q13] ' + s); } catch {} };
  const p = document.querySelector('[data-infinite-pagination]');
  const input = p.querySelector('[data-infinite-page-input]');
  input.addEventListener('blur', () => log('blur value="' + input.value + '"'));
  input.addEventListener('input', () => log('input value="' + input.value + '"'));
  const hs = history.pushState, hr = history.replaceState;
  history.pushState = function(...a) { log('pushState ' + (a[2] || '')); return hs.apply(this, a); };
  history.replaceState = function(...a) { log('replaceState ' + (a[2] || '')); return hr.apply(this, a); };
  const of = window.fetch;
  window.fetch = function(u, o) { const s = typeof u === 'string' ? u : (u && u.url) || ''; if (/page\\//.test(s)) log('fetch ' + s); return of.apply(this, arguments); };
  return true;
})()`);

await snap('step0 初始 page/2');

// 上滑刷页：先滚到底，再 wheel 上滑拉出空白区触发 loadNext
console.log('\n===== 上滑刷页 =====');
await ev(`window.scrollTo(0, document.documentElement.scrollHeight);`);
await wait(300);
await snap('step1 滚到底部');
await wheelUp(400, 6);
await wait(1500);
await snap('step2 上滑后（期望 page/3）');
await wheelUp(400, 6);
await wait(1500);
await snap('step3 再上滑（期望 page/4）');

// 输入 5 跳转
console.log('\n===== 输入5跳转 =====');
await clickAt('[data-infinite-page-input]');
await wait(200);
await typeKey('5', 53);
await wait(300);
await snap('step4 输入5后');
await clickAt('[data-infinite-jump] button');
await wait(500);
await snap('step5 点击跳转后 500ms');
await wait(2000);
await snap('step6 +2.5s');
await wait(1500);
await snap('step7 +4s');

console.log('\n===== 最终事件 =====');
dumpLogs('final');
ws.close(); process.exit(0);