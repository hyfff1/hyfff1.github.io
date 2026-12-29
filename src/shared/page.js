// Behaviour shared by the home page and the project pages: language, menu, reading progress, scroll-drawn figures.
import { getLanguage, setLanguage } from './i18n.js';
import { context } from '../render/parts.js';

const html = document.documentElement;
export const motionOn = () => html.classList.contains('motion');
export const currentContext = () => context(getLanguage(), html.dataset.root || '/', html.dataset.index || '');

let figures = [];
/** Runs on every scroll frame. */
export function updatePage(y = scrollY, view = innerHeight) {
  const max = html.scrollHeight - view;
  html.style.setProperty('--read', max > 0 ? Math.min(1, y / max).toFixed(4) : 0);
  if (!motionOn()) return;
  for (const figure of figures) {
    const { top, bottom } = figure.getBoundingClientRect();
    if (bottom < -200 || top > view + 200) continue;
    figure.style.setProperty('--p', Math.min(1, Math.max(0, (view * 0.94 - top) / (view * 0.62))).toFixed(4));
  }
}

function bind(render, after) {
  figures = [...document.querySelectorAll('[data-scrub]')];
  const menu = document.querySelector('.menu'), nav = document.querySelector('.links');
  const toggle = (open) => {
    const { ui } = currentContext().t;
    nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', String(open)); menu.textContent = open ? ui.close : ui.menu;
  };
  menu.addEventListener('click', () => toggle(menu.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', () => toggle(false));
  nav.parentElement.addEventListener('keydown', (event) => { if (event.key === 'Escape') { toggle(false); menu.focus(); } });
  document.querySelectorAll('[data-lang]').forEach((button) => button.addEventListener('click', () => {
    if (button.dataset.lang === getLanguage()) return;
    setLanguage(button.dataset.lang);
    show(render, after, true);
    document.querySelector(`[data-lang="${getLanguage()}"]`)?.focus();
  }));
  after?.();
  updatePage();
}

function show(render, after, keepPlace) {
  const ratio = keepPlace ? scrollY / Math.max(1, html.scrollHeight - innerHeight) : 0;
  const x = currentContext();
  html.lang = x.lang === 'zh' ? 'zh-CN' : 'en';
  const page = render(x);
  document.querySelector('#app').innerHTML = page.html;
  document.title = page.title;
  document.querySelector('meta[name="description"]').content = page.description;
  bind(render, after);
  if (keepPlace) scrollTo({ top: ratio * (html.scrollHeight - innerHeight), behavior: 'instant' });
}

/** The page arrives already rendered in English. Only another language needs a new render. */
export function startPage(render, after) {
  if (getLanguage() === 'en') bind(render, after); else show(render, after, false);
}
