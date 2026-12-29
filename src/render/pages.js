// One entry per page: its title, description and body. Used by the build and by the browser.
import { renderHome } from './home.js';
import { renderCase } from './case.js';
import { caseText } from './parts.js';

export const homePage = (x) => ({ title: x.meta.title, description: x.meta.description, html: renderHome(x) });
export const casePage = (x, slug) => {
  const c = caseText(x, slug);
  return { title: `${c.short} | LAM Wan Fung (Eric)`, description: `${c.title}. ${c.line}`, html: renderCase(x, slug) };
};
