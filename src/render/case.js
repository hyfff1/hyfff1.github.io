import { cases, CASE_ORDER } from '../content/cases.js';
import { esc, page, file, casePath, caseText, header, footer, arrow, out } from './parts.js';
import { figure, plannerImages } from './figures.js';

const block = (x) => ([type, ...rest]) => {
  if (type === 'h') return `<h2>${esc(rest[0])}</h2>`;
  if (type === 'p') return `<p>${esc(rest[0])}</p>`;
  if (type === 'list') return `<ul>${rest[0].map((item) => `<li>${esc(item)}</li>`).join('')}</ul>`;
  if (type === 'figure') return figure(rest[0], x);
  if (type === 'images') return plannerImages(rest[0], rest[1], x);
  if (type === 'table') return `<div class="scroll" tabindex="0" role="region" aria-label="${esc(rest[0][0])}"><table><thead><tr>${rest[0].map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rest[1].map((row) => `<tr>${row.map((cell, i) => (i ? `<td>${esc(cell)}</td>` : `<th scope="row">${esc(cell)}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>`;
  throw new Error(`Unknown block ${type}`);
};

export function renderCase(x, slug) {
  const data = cases[slug], c = caseText(x, slug), { ui } = x.t, links = data.links || {};
  const next = CASE_ORDER[(CASE_ORDER.indexOf(slug) + 1) % CASE_ORDER.length];
  const fact = (label, value) => `<div><dt>${esc(label)}</dt><dd>${value}</dd></div>`;
  const buttons = [
    links.live && `<a class="btn solid" href="${links.live}" ${out}>${esc(ui.live)}${arrow}</a>`,
    links.report && `<a class="btn solid" href="${file(x, 'report/index.html')}">${esc(c.reportText)}</a>`,
    links.repo && `<a class="btn" href="${links.repo}" ${out}>${esc(ui.repo)}${arrow}</a>`,
  ].filter(Boolean).join('');
  return `${header(x)}<main id="main" class="case case-${slug}">
    <div class="wrap case-head"><a class="back" href="${page(x)}#work">${esc(ui.allWork)}</a>
      <h1>${esc(c.title)}</h1><p class="case-line">${esc(c.line)}</p>${buttons ? `<div class="actions">${buttons}</div>` : ''}
      <dl class="case-facts">${fact(ui.status, esc(c.status))}${fact(ui.role, esc(c.role))}${fact(ui.period, esc(c.period))}${fact(ui.tools, esc(c.tools.join(x.lang === 'zh' ? '、' : ', ')))}</dl></div>
    ${data.figure && data.figure !== 'planner' ? `<div class="wrap"><div class="case-stage job-${slug}">${figure(data.figure, x)}</div></div>` : ''}
    <div class="wrap"><div class="prose">${c.blocks.map(block(x)).join('')}</div></div>
    <a class="next" href="${page(x, casePath(next))}"><span class="wrap"><span>${esc(ui.next)}</span><strong>${esc(caseText(x, next).short)}</strong></span></a>
  </main>${footer(x)}`;
}
