// Pure functions from content to HTML. They run in the browser and, at build time, in Node,
// so every page already holds its full English text before any script runs.
import content from '../content/content.json';
import { home } from '../content/home.js';
import { cases } from '../content/cases.js';

export const esc = (value = '') => String(value).replace(/[&<>'"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[c]));

/** Everything a page needs. root is the path back to the site's top folder. */
export function context(lang = 'en', root = '/', index = '') {
  return { lang, root, index, t: home[lang], id: content[lang].identity, meta: content[lang].meta };
}
export const page = (x, path = '') => `${x.root}${path}${path === '' || path.endsWith('/') ? x.index : ''}` || './';
export const file = (x, path) => `${x.root}${path}`;
export const casePath = (slug) => `work/${slug}/`;
export const caseText = (x, slug) => cases[slug][x.lang];
export const cvFile = (lang) => `resume/LAM_Wan_Fung_Resume_${lang === 'zh' ? 'CN' : 'EN'}.pdf`;
export const out = 'target="_blank" rel="noopener"';
export const arrow = '<svg class="arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12 12 4M5.5 4H12v6.5"/></svg>';
export const down = '<svg class="arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v9M4 8.5 8 12.5l4-4"/></svg>';

export function header(x, { home: isHome = false } = {}) {
  const { ui } = x.t;
  const to = (id) => `${isHome ? '' : page(x)}#${id}`;
  const links = Object.entries(ui.nav).map(([id, label]) => `<a href="${to(id)}" data-nav="${id}">${esc(label)}</a>`).join('');
  return `<a class="skip" href="#main">${esc(ui.skip)}</a>
  <header class="bar"><div class="bar-in">
    <a class="mark" href="${isHome ? '#top' : page(x)}">LAM Wan Fung</a>
    <nav class="links" id="site-nav" aria-label="${esc(ui.menu)}">${links}</nav>
    <div class="tools">
      <div class="lang" role="group" aria-label="${esc(ui.language)}"><button type="button" data-lang="en" aria-pressed="${x.lang === 'en'}">EN</button><button type="button" data-lang="zh" aria-pressed="${x.lang === 'zh'}">中</button></div>
      <button class="menu" type="button" aria-expanded="false" aria-controls="site-nav">${esc(ui.menu)}</button>
    </div>
  </div><i class="progress" aria-hidden="true"></i></header>`;
}

export function footer(x) {
  return `<footer class="foot"><span>© 2026 ${esc(x.id.name)}</span><a href="${page(x, 'desk/')}">${esc(x.t.contact.desk)}</a></footer>`;
}
