import './styles.css';
import { getContent } from '../shared/i18n.js';
import { bindLanguageControls, onLanguageChange } from '../shared/i18n.js';
import { shouldUseStatic3D } from '../shared/motion-utils.js';
import { motion } from '../config/motion.js';
import { nextCameraState } from './camera-state.js';
import { sendAppMessage, isSameOriginMessage } from './interactions.js';
import { withTimeout } from '../shared/async.js';

const c = getContent();
document.title = c.desk.title;
document.querySelector('#desk-root').innerHTML = `
  <main class="desk-scene" data-state="LOADING" data-lamp="on">
    <div class="desk-css-layer" aria-hidden="true"></div>
    <canvas class="desk-webgl" aria-label="${c.desk.title}"></canvas>
    <div class="desk-noise" aria-hidden="true"></div>
    <header class="desk-header"><a class="desk-brand" href="/">LWF / ERIC</a><p data-i18n="desk.hint">${c.desk.hint}</p></header>
    <div class="desk-loading" role="status"><span class="desk-loader"></span><p data-i18n="desk.loading">${c.desk.loading}</p><a href="/#about" hidden data-i18n="nav.classic">${c.nav.classic}</a></div>
    <button class="desk-start" type="button" hidden><span data-i18n="desk.clickStart">${c.desk.clickStart}</span><small>LWF · DECISION ANALYTICS</small></button>
    <div class="desk-hover" role="status" hidden></div>
    <button class="desk-back" type="button" hidden data-i18n="desk.back">${c.desk.back}</button>
    <nav class="desk-tools" aria-label="Desk objects" hidden>
      <button type="button" data-desk-action="monitor" data-i18n="desk.monitor">${c.desk.monitor}</button>
      <button type="button" data-desk-action="coin" data-i18n="desk.coin">${c.desk.coin}</button>
      <button type="button" data-desk-action="notebook" data-i18n="desk.notebook">${c.desk.notebook}</button>
      <button type="button" data-desk-action="mug" data-i18n="desk.mug">${c.desk.mug}</button>
      <button type="button" data-desk-action="lamp" data-i18n="desk.lamp">${c.desk.lamp}</button>
    </nav>
    <footer class="desk-footer">
      <a href="/#about" data-i18n="nav.classic">${c.nav.classic}</a>
      <button class="desk-sound" type="button" aria-pressed="false" data-i18n="desk.sound">${c.desk.sound}</button>
      <div class="desk-language" role="group" aria-label="${c.nav.language}"><button type="button" data-lang="zh">中</button><button type="button" data-lang="en">EN</button></div>
    </footer>
  </main>`;

bindLanguageControls();
onLanguageChange(() => { document.title = getContent().desk.title; });

if (shouldUseStatic3D()) {
  location.replace('/#about');
} else {
  const startedAt = performance.now();
  withTimeout(
    import('./DeskScene.js'),
    motion.desk.loading.timeoutMs,
    'Desk load timed out',
  ).then(async ({ DeskScene }) => {
    const root = document.querySelector('.desk-scene');
    const loading = root.querySelector('.desk-loading');
    const start = root.querySelector('.desk-start');
    const tools = root.querySelector('.desk-tools');
    const back = root.querySelector('.desk-back');
    const hover = root.querySelector('.desk-hover');
    let state = 'LOADING';
    let idleTimer;
    let scene;
    const labels = () => ({ monitor: getContent().desk.monitor, coin: getContent().desk.coin, notebook: getContent().desk.notebook, mug: getContent().desk.mug, lamp: getContent().desk.lamp });
    const resetIdle = () => {
      clearTimeout(idleTimer);
      if (state === 'DESK') idleTimer = setTimeout(() => dispatch({ type: 'TIMEOUT' }), motion.desk.camera.idleTimeoutMs);
    };
    const setState = (next) => {
      state = next;
      root.dataset.state = state;
      start.hidden = state !== 'IDLE';
      tools.hidden = state === 'LOADING' || state === 'IDLE';
      back.hidden = state !== 'MONITOR';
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
      onHover: (name) => {
        const key = name.replace('hit_', '');
        hover.hidden = !labels()[key];
        hover.textContent = labels()[key] || '';
      },
    });
    await scene.loadAvailableModel();
    const remaining = Math.max(0, motion.desk.loading.minMs - (performance.now() - startedAt));
    await new Promise((resolve) => setTimeout(resolve, remaining));
    loading.hidden = true;
    window.__DESK_READY__ = true;
    dispatch({ type: 'READY' });

    start.addEventListener('click', () => dispatch({ type: 'START' }));
    back.addEventListener('click', () => dispatch({ type: 'ESCAPE' }));
    root.querySelectorAll('[data-desk-action]').forEach((button) => button.addEventListener('click', () => action(button.dataset.deskAction)));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        dispatch({ type: 'ESCAPE' });
        scene.iframe?.blur();
        root.querySelector('[data-desk-action="monitor"]')?.focus();
      }
      resetIdle();
    });
    document.addEventListener('pointerdown', resetIdle, { passive: true });
    addEventListener('message', (event) => {
      if (!isSameOriginMessage(event) || event.source !== scene.iframe.contentWindow) return;
      if (event.data?.type === 'pointer') resetIdle();
      if (event.data?.type === 'escape') dispatch({ type: 'ESCAPE' });
    });
    root.querySelector('.desk-sound').addEventListener('click', (event) => {
      const enabled = event.currentTarget.getAttribute('aria-pressed') !== 'true';
      event.currentTarget.setAttribute('aria-pressed', String(enabled));
      event.currentTarget.textContent = enabled ? 'Sound on' : getContent().desk.sound;
    });
    window.__DESK_SCENE__ = scene;
  }).catch((error) => {
    console.error('Desk scene failed.', error);
    const loading = document.querySelector('.desk-loading');
    loading.classList.add('desk-error');
    loading.querySelector('.desk-loader').hidden = true;
    loading.querySelector('p').textContent = getContent().desk.loadingError;
    loading.querySelector('a').hidden = false;
    document.querySelector('.desk-start').hidden = true;
  });
}
