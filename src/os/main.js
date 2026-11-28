import './styles.css';
import { getContent, getLanguage, setLanguage, onLanguageChange } from '../shared/i18n.js';
import { isReducedMotion } from '../shared/motion-utils.js';
import { motion } from '../config/motion.js';
import { createWindowStore } from './windows.js';
import { APP_ORDER, WINDOW_APPS, appIcon, renderApp } from './apps.js';
import { executeCommand } from './terminal.js';

const root = document.querySelector('#os-root');
const store = createWindowStore();
const terminalHistory = [];
let selectedIcon = null;
let startOpen = false;

root.innerHTML = `<main class="os-viewport"><div class="os-screen">
  <div class="os-wallpaper" aria-hidden="true"><span>LWF</span><small>DECISION / ANALYTICS</small></div>
  <div class="os-icons" role="group" aria-label="Applications"></div>
  <div class="os-windows"></div>
  <div class="os-start-menu" hidden></div>
  <footer class="os-taskbar"><button class="os-start" type="button">LWF <span></span></button><div class="os-taskbar-windows"></div><button class="os-language" type="button" aria-label="Language"></button><time class="os-clock"></time><a class="os-classic" href="/#about">Classic</a></footer>
</div></main><div class="os-boot" role="status"><strong>LWF-OS</strong><span>DECISION ANALYTICS</span><i></i></div>`;

const viewport = root.querySelector('.os-viewport');
const screen = root.querySelector('.os-screen');
const windowsRoot = root.querySelector('.os-windows');
const taskbarWindows = root.querySelector('.os-taskbar-windows');
const startMenu = root.querySelector('.os-start-menu');

function renderIcons() {
  const c = getContent();
  root.querySelector('.os-icons').innerHTML = APP_ORDER.map((app) => `<button class="os-icon ${selectedIcon === app ? 'selected' : ''}" type="button" data-app="${app}" aria-label="${c.os.apps[app]}">${appIcon(app)}<span>${c.os.apps[app]}</span></button>`).join('');
  root.querySelectorAll('.os-icon').forEach((button) => {
    button.addEventListener('click', () => { selectedIcon = button.dataset.app; renderIcons(); });
    button.addEventListener('dblclick', () => openApp(button.dataset.app));
    button.addEventListener('keydown', (event) => { if (event.key === 'Enter') { event.preventDefault(); openApp(button.dataset.app); } });
  });
}

function renderStartMenu() {
  const c = getContent();
  startMenu.hidden = !startOpen;
  startMenu.innerHTML = `<p>LWF-OS / 2026</p>${APP_ORDER.map((app) => `<button type="button" data-start-app="${app}">${appIcon(app)}<span>${c.os.apps[app]}</span></button>`).join('')}`;
  startMenu.querySelectorAll('[data-start-app]').forEach((button) => button.addEventListener('click', () => { startOpen = false; renderStartMenu(); openApp(button.dataset.startApp); }));
}

function syncWindowStyles() {
  root.querySelectorAll('.os-window').forEach((element) => {
    const item = store.get(element.dataset.app);
    if (!item) return;
    element.style.zIndex = item.z;
    element.classList.toggle('focused', store.focused === item.app);
    element.hidden = item.minimized;
  });
  renderTaskbar();
}

function bindWindow(element) {
  const app = element.dataset.app;
  element.addEventListener('pointerdown', () => { store.focus(app); syncWindowStyles(); });
  element.querySelector('[data-window-close]').addEventListener('click', () => closeApp(app));
  element.querySelector('[data-window-minimize]').addEventListener('click', () => minimizeApp(app));
  const titlebar = element.querySelector('.os-titlebar');
  titlebar.addEventListener('pointerdown', (event) => {
    if (event.target.closest('button')) return;
    event.preventDefault();
    titlebar.setPointerCapture(event.pointerId);
    const item = store.get(app);
    const origin = { x: event.clientX, y: event.clientY, left: item.x, top: item.y };
    const move = (moveEvent) => {
      const scale = viewport.clientWidth / motion.os.desktop.width;
      item.x = Math.max(0, Math.min(1280 - item.width, origin.left + (moveEvent.clientX - origin.x) / scale));
      item.y = Math.max(0, Math.min(960 - item.height, origin.top + (moveEvent.clientY - origin.y) / scale));
      element.style.left = `${item.x}px`; element.style.top = `${item.y}px`;
    };
    const up = () => {
      titlebar.removeEventListener('pointermove', move);
      titlebar.removeEventListener('pointerup', up);
      titlebar.removeEventListener('pointercancel', up);
    };
    titlebar.addEventListener('pointermove', move);
    titlebar.addEventListener('pointerup', up);
    titlebar.addEventListener('pointercancel', up);
  });
  if (app === 'terminal') {
    element.querySelector('.terminal-form').addEventListener('submit', (event) => {
      event.preventDefault();
      const input = element.querySelector('input');
      const command = input.value;
      if (!command.trim()) return;
      input.value = '';
      runTerminal(command);
    });
  }
}

function renderTerminalOutput() {
  const output = root.querySelector('.terminal-output');
  if (!output) return;
  output.replaceChildren(...terminalHistory.map((entry) => {
    const line = document.createElement('div');
    line.textContent = entry.text;
    return line;
  }));
  output.scrollTop = output.scrollHeight;
}

function renderWindows() {
  const c = getContent();
  windowsRoot.innerHTML = store.windows.map((item) => `<section class="os-window ${store.focused === item.app ? 'focused' : ''}" data-app="${item.app}" role="dialog" aria-label="${c.os.apps[item.app]}" style="left:${item.x}px;top:${item.y}px;width:${item.width}px;height:${item.height}px;z-index:${item.z}" ${item.minimized ? 'hidden' : ''}>
    <header class="os-titlebar"><span class="os-title-icon">${appIcon(item.app)}</span><strong>${c.os.apps[item.app]}</strong><div class="os-window-controls"><button type="button" data-window-minimize aria-label="${c.os.minimize}">−</button><button type="button" data-window-close aria-label="${c.os.close}">×</button></div></header>
    <div class="os-window-body">${renderApp(item.app, c, getLanguage())}</div>
  </section>`).join('');
  windowsRoot.querySelectorAll('.os-window').forEach(bindWindow);
  renderTerminalOutput();
  renderTaskbar();
}

function renderTaskbar() {
  const c = getContent();
  taskbarWindows.innerHTML = store.windows.map((item) => `<button type="button" data-taskbar-app="${item.app}" class="${store.focused === item.app && !item.minimized ? 'active' : ''}">${c.os.apps[item.app]}</button>`).join('');
  taskbarWindows.querySelectorAll('[data-taskbar-app]').forEach((button) => button.addEventListener('click', () => {
    const item = store.get(button.dataset.taskbarApp);
    if (store.focused === item.app && !item.minimized) store.minimize(item.app); else store.focus(item.app);
    syncWindowStyles();
  }));
  root.querySelector('.os-language').textContent = getLanguage() === 'en' ? '中' : 'EN';
  root.querySelector('.os-start').setAttribute('aria-label', c.os.start);
  root.querySelector('.os-classic').textContent = c.nav.classic;
}

export function openApp(app) {
  if (!WINDOW_APPS.includes(app)) return;
  store.open(app);
  renderWindows();
  if (app === 'terminal') root.querySelector('.os-window[data-app="terminal"] input')?.focus();
}

export function closeApp(app) {
  const element = root.querySelector(`.os-window[data-app="${app}"]`);
  element?.classList.add('closing');
  setTimeout(() => { store.close(app); renderWindows(); }, isReducedMotion() ? 0 : motion.os.close.durationMs);
}

export function minimizeApp(app) {
  const element = root.querySelector(`.os-window[data-app="${app}"]`);
  element?.classList.add('minimizing');
  setTimeout(() => { store.minimize(app); syncWindowStyles(); }, isReducedMotion() ? 0 : motion.os.close.minimizeMs);
}

async function runTerminal(command) {
  terminalHistory.push({ text: `eric@lwf:~$ ${command}` });
  const result = executeCommand(command, getContent().os);
  if (result.action === 'clear') terminalHistory.length = 0;
  else if (result.text) terminalHistory.push({ text: result.text });
  renderWindows();
  if (result.action === 'open') openApp(result.app);
  if (result.action === 'lang') setLanguage(getLanguage() === 'en' ? 'zh' : 'en');
  if (result.action === 'output' && !isReducedMotion()) {
    const entry = terminalHistory.at(-1);
    entry.text = '';
    for (const character of result.text) {
      entry.text += character;
      renderTerminalOutput();
      await new Promise((resolve) => setTimeout(resolve, motion.os.terminal.typeMs));
    }
  }
}

function updateClock() {
  root.querySelector('.os-clock').textContent = new Intl.DateTimeFormat(getLanguage() === 'zh' ? 'zh-HK' : 'en-HK', { timeZone: motion.os.taskbar.clockZone, hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date());
}

root.querySelector('.os-start').addEventListener('click', () => { startOpen = !startOpen; renderStartMenu(); });
root.querySelector('.os-language').addEventListener('click', () => setLanguage(getLanguage() === 'en' ? 'zh' : 'en'));
onLanguageChange(() => {
  document.title = 'LWF-OS — LAM Wan Fung';
  renderIcons(); renderStartMenu(); renderWindows(); updateClock();
});
new ResizeObserver(() => { screen.style.transform = `scale(${viewport.clientWidth / motion.os.desktop.width})`; }).observe(viewport);
setInterval(updateClock, motion.os.taskbar.updateMs);
updateClock(); renderIcons(); renderStartMenu(); renderTaskbar();
document.title = 'LWF-OS — LAM Wan Fung';

addEventListener('pointerdown', () => {
  if (window.parent !== window) window.parent.postMessage({ type: 'pointer' }, location.origin);
}, { passive: true });
addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && window.parent !== window) window.parent.postMessage({ type: 'escape' }, location.origin);
});
addEventListener('message', (event) => {
  if (event.origin !== location.origin || event.data?.type !== 'open') return;
  openApp(event.data.app);
});

let booted = false;
try { booted = sessionStorage.getItem('lwf-os-booted') === '1'; sessionStorage.setItem('lwf-os-booted', '1'); } catch { /* storage is optional */ }
if (booted || isReducedMotion()) root.querySelector('.os-boot').hidden = true;
else setTimeout(() => { root.querySelector('.os-boot').hidden = true; }, motion.os.boot.durationMs);
window.__OS_STORE__ = store;
window.__OS_READY__ = true;
