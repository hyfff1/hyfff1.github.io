import './styles.css';
import { getContent } from '../shared/i18n.js';
import { bindLanguageControls, onLanguageChange } from '../shared/i18n.js';
import { shouldUseStatic3D } from '../shared/motion-utils.js';
import { motion } from '../config/motion.js';
import { nextCameraState } from './camera-state.js';
import { sendAppMessage, isSameOriginMessage } from './interactions.js';
import { withTimeout } from '../shared/async.js';
import { isMotionEnabled } from '../shared/motion-utils.js';

const c = getContent();
document.title = c.desk.title;
document.querySelector('#desk-root').innerHTML = `
  <main class="desk-scene" data-state="LOADING" data-lamp="on">
    <div class="desk-css-layer" aria-hidden="true"></div>
    <canvas class="desk-webgl" aria-label="${c.desk.title}"></canvas>
    <div class="desk-noise" aria-hidden="true"></div>
    <div class="desk-spotlight" aria-hidden="true"></div>
    <header class="desk-header"><a class="desk-brand" href="/">LWF / ERIC</a><p data-i18n="desk.hint">${c.desk.hint}</p></header>
    <div class="desk-loading" role="status"><span class="desk-percent" aria-hidden="true">0%</span><span class="desk-loader" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></span><p data-i18n="desk.loading">${c.desk.loading}</p><a href="/#about" hidden data-i18n="nav.classic">${c.nav.classic}</a></div>
    <button class="desk-start" type="button" hidden><span data-i18n="desk.clickStart">${c.desk.clickStart}</span><small>LWF · DECISION ANALYTICS</small></button>
    <div class="desk-hover" role="status" hidden></div>
    <button class="desk-back" type="button" hidden data-i18n="desk.back">${c.desk.back}</button>
    <footer class="desk-footer">
      <a href="/#about" data-i18n="nav.classic">${c.nav.classic}</a>
      <div class="desk-language" role="group" aria-label="${c.nav.language}"><button type="button" data-lang="zh">中</button><button type="button" data-lang="en">EN</button></div>
    </footer>
  </main>`;

bindLanguageControls();

// G4：鼠標聚光灯（觸屏／減少動畫不顯示）。
if (isMotionEnabled('G4') && matchMedia('(pointer: fine)').matches) {
  const spot = document.querySelector('.desk-spotlight');
  spot.style.setProperty('--spot-radius', `${motion.global.spotlight.radiusPx}px`);
  spot.style.setProperty('--spot-color', `rgba(229,72,77,${motion.global.spotlight.alpha})`);
  addEventListener('pointermove', (event) => {
    spot.style.setProperty('--x', `${event.clientX}px`);
    spot.style.setProperty('--y', `${event.clientY}px`);
    spot.dataset.active = 'true';
  }, { passive: true });
}
onLanguageChange(() => { document.title = getContent().desk.title; });

if (shouldUseStatic3D()) {
  location.replace('/#about');
} else {
  const startedAt = performance.now();
  const loadingEl = document.querySelector('.desk-loading');
  const percentEl = loadingEl.querySelector('.desk-percent');
  const barEl = loadingEl.querySelector('.desk-loader');
  let shown = 0;
  const showProgress = (value) => {
    shown = Math.max(shown, Math.min(100, Math.round(value)));
    percentEl.textContent = `${shown}%`;
    barEl.style.setProperty('--progress', `${shown}%`);
    barEl.setAttribute('aria-valuenow', String(shown));
    window.__DESK_PROGRESS__ = shown;
  };
  showProgress(5);
  withTimeout(
    import('./DeskScene.js'),
    motion.desk.loading.timeoutMs,
    'Desk load timed out',
  ).then(async ({ DeskScene }) => {
    showProgress(40);
    const root = document.querySelector('.desk-scene');
    const loading = root.querySelector('.desk-loading');
    const start = root.querySelector('.desk-start');
    const back = root.querySelector('.desk-back');
    const hover = root.querySelector('.desk-hover');
    let state = 'LOADING';
    let idleTimer;
    let leaveTimer;
    let scene;
    const labels = () => ({ monitor: getContent().desk.monitor, coin: getContent().desk.coin, notebook: getContent().desk.notebook, mug: getContent().desk.mug, lamp: getContent().desk.lamp });
    const resetIdle = () => {
      clearTimeout(idleTimer);
      if (state === 'DESK') idleTimer = setTimeout(() => dispatch({ type: 'TIMEOUT' }), motion.desk.camera.idleTimeoutMs);
    };
    const cancelLeave = () => clearTimeout(leaveTimer);
    const setState = (next) => {
      cancelLeave();
      state = next;
      root.dataset.state = state;
      start.hidden = state !== 'IDLE';
      back.hidden = state !== 'MONITOR';
      hover.hidden = true;
      root.querySelector('.desk-header').hidden = state === 'MONITOR';
      scene?.setState(state);
      resetIdle();
    };
    const dispatch = (event) => setState(nextCameraState(state, event));
    const action = (name) => {
      resetIdle();
      if (name === 'monitor') { dispatch({ type: 'MONITOR' }); return; }
      const lampOn = scene.action(name);
      if (name === 'lamp') root.dataset.lamp = lampOn ? 'on' : 'off';
      if (name === 'coin' || name === 'notebook' || name === 'mug') {
        dispatch({ type: 'MONITOR' });
        const app = { coin: 'runsim', notebook: 'education', mug: 'contact' }[name];
        sendAppMessage(scene.iframe, app);
      }
    };
    scene = new DeskScene(root.querySelector('canvas'), root.querySelector('.desk-css-layer'), {
      onAction: action,
      onHover: (name, x, y) => {
        const key = name.replace('hit_', '');
        const label = labels()[key] || '';
        hover.textContent = label;
        hover.hidden = !label;
        if (label) {
          const px = Math.min(x + 18, innerWidth - hover.offsetWidth - 16);
          const py = Math.max(12, Math.min(y - 44, innerHeight - hover.offsetHeight - 16));
          hover.style.transform = `translate(${Math.max(12, px)}px, ${py}px)`;
        }
      },
    });
    showProgress(60);
    await scene.loadAvailableModel();
    showProgress(85);
    // 最短停留 minMs：剩餘時間內把進度從目前值平滑走到 100%。
    const remaining = Math.max(0, motion.desk.loading.minMs - (performance.now() - startedAt));
    const from = shown;
    const rampStart = performance.now();
    await new Promise((resolve) => {
      const step = () => {
        const t = remaining === 0 ? 1 : Math.min(1, (performance.now() - rampStart) / remaining);
        showProgress(from + (100 - from) * t);
        if (t < 1) requestAnimationFrame(step); else resolve();
      };
      step();
    });
    showProgress(100);
    loading.classList.add('desk-loading-out');
    setTimeout(() => { loading.hidden = true; }, 350);
    window.__DESK_READY__ = true;
    dispatch({ type: 'READY' });

    // D2：在 MONITOR 時，指針離開屏幕區域 exitDelayMs（1 秒）後回到 DESK；1 秒內回到屏幕則取消。
    scene.iframe.addEventListener('pointerleave', () => {
      cancelLeave();
      if (state === 'MONITOR') leaveTimer = setTimeout(() => dispatch({ type: 'ESCAPE' }), motion.desk.camera.exitDelayMs);
    });
    scene.iframe.addEventListener('pointerenter', cancelLeave);
    start.addEventListener('click', () => dispatch({ type: 'START' }));
    back.addEventListener('click', () => dispatch({ type: 'ESCAPE' }));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        dispatch({ type: 'ESCAPE' });
        scene.iframe?.blur();
        root.querySelector('.desk-brand')?.focus();
      }
      resetIdle();
    });
    document.addEventListener('pointerdown', resetIdle, { passive: true });
    addEventListener('message', (event) => {
      if (!isSameOriginMessage(event) || event.source !== scene.iframe.contentWindow) return;
      if (event.data?.type === 'pointer') resetIdle();
      if (event.data?.type === 'escape') dispatch({ type: 'ESCAPE' });
    });
    window.__DESK_SCENE__ = scene;
  }).catch((error) => {
    console.error('Desk scene failed.', error);
    const loading = document.querySelector('.desk-loading');
    loading.classList.add('desk-error');
    loading.querySelector('.desk-loader').hidden = true;
    loading.querySelector('.desk-percent').hidden = true;
    loading.querySelector('p').textContent = getContent().desk.loadingError;
    loading.querySelector('a').hidden = false;
    document.querySelector('.desk-start').hidden = true;
  });
}
