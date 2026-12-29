import repos from '../content/repos.json';
import { cases, FEATURED } from '../content/cases.js';
import { esc, page, file, casePath, caseText, cvFile, header, footer, arrow, down, out } from './parts.js';
import { figure } from './figures.js';

const lines = (list) => list.map((line) => `<span class="line"><span>${esc(line)}</span></span>`).join(' ');
const still = (x, name) => `<img class="still" src="${file(x, `img/network-${name}.svg`)}" alt="" loading="lazy" width="900" height="720">`;

function hero(x) {
  const h = x.t.hero;
  const other = x.lang === 'zh' ? 'en' : 'zh';
  const targets = ['finance', 'ai', 'banking'];
  return `<section class="hero" id="top" data-scene="venn" data-hold="0,0.04">
    <div class="hero-in">
      <p class="who"><strong>${esc(h.name)}</strong><span>${esc(h.role)}</span></p>
      <h1>${lines(h.title)}</h1>
      <p class="hero-lead">${esc(h.lead)}</p>
      <div class="actions"><a class="btn solid" href="#work">${esc(h.explore)}</a><a class="btn" href="${file(x, cvFile(x.lang))}" download>${esc(h.cv)}${down}</a><a class="quiet" href="${file(x, cvFile(other))}" download>${esc(h.cvOther)}</a></div>
      <ul class="fields">${h.fields.map((f, i) => `<li><a href="#${targets[i]}">${esc(f)}</a></li>`).join('')}</ul>
    </div>
    ${still(x, 'venn')}
  </section>`;
}

function about(x) {
  const a = x.t.about;
  return `<section class="about" id="about" data-scene="drift" data-hold="-0.25,0.1"><div class="wrap about-in">
    <h2>${esc(a.title)}</h2>
    <div class="about-text">${a.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
    <dl class="facts">${a.facts.map((f) => `<div><dt>${esc(f.label)}</dt>${f.rows.map((r) => `<dd>${esc(r)}</dd>`).join('')}</div>`).join('')}</dl>
  </div></section>`;
}

function interests(x) {
  const t = x.t.interests;
  return `<section class="interests" id="interests">
    <div class="act act-open" data-scene="trio" data-hold="-0.05,0"><div class="stick"><div class="wrap"><h2>${esc(t.title)}</h2><p>${esc(t.lead)}</p></div></div>${still(x, 'trio')}</div>
    ${t.fields.map((f) => `<article class="act act-${f.side}" id="${f.id}" data-scene="${f.scene}" data-hold="-0.02,0"><div class="stick"><div class="wrap"><div class="act-text">
      <h3>${esc(f.name)}</h3><p class="state">${esc(f.state)}</p>
      <p class="act-body">${esc(f.body)}</p>
      <p class="topics"><span>${esc(f.topicsLabel)}</span> ${f.topics.map((topic) => `<b>${esc(topic)}</b>`).join('')}</p>
      ${f.link ? `<a class="link" href="${page(x, casePath(f.link.slug))}">${esc(f.link.text)}</a>` : ''}
      <p class="act-note">${esc(f.caption)}</p>
    </div></div></div>${still(x, f.scene)}</article>`).join('')}
  </section>`;
}

function project(x, slug, index) {
  const c = caseText(x, slug), { ui } = x.t;
  return `<article class="job job-${slug}"><a href="${page(x, casePath(slug))}">
    <div class="job-stage">${figure(cases[slug].figure, x)}<span class="job-cta" aria-hidden="true">${esc(ui.viewProject)}${arrow}</span></div>
    <div class="job-text"><p class="job-meta"><span class="num">${String(index + 1).padStart(2, '0')}</span><span>${esc(c.field)}</span><span class="tag">${esc(c.status)}</span></p>
      <h3>${esc(c.short)}</h3><p>${esc(c.line)}</p>
      <p class="stack"><span class="vh">${esc(ui.tools)}: </span>${c.tools.map((tool) => `<span>${esc(tool)}</span>`).join('')}</p>
      <span class="link">${esc(ui.viewProject)}</span></div>
  </a></article>`;
}

/** The list of public repositories. The browser calls this again when GitHub has something newer. */
export function repoList(x, list) {
  const g = x.t.work.github;
  const byRepo = Object.fromEntries(Object.entries(cases).filter(([, c]) => c.repo).map(([slug, c]) => [c.repo, slug]));
  return list.map((r) => {
    const slug = byRepo[r.name];
    const title = slug ? caseText(x, slug).short : r.title || r.name;
    const summary = slug ? caseText(x, slug).line : r.description || r.summary || g.noSummary;
    return `<li><div><a href="${esc(r.url)}" ${out}><strong>${esc(title)}</strong></a><p>${esc(summary)}</p></div>
      <p class="repo-meta"><span>${esc(r.language)}</span><time datetime="${esc(r.pushed)}">${esc(g.updated)} ${esc(r.pushed)}</time>${!slug && r.homepage ? `<a href="${esc(r.homepage)}" ${out}>${esc(x.t.ui.live)}</a>` : ''}${slug ? `<a href="${page(x, casePath(slug))}">${esc(g.caseLink)}</a>` : ''}</p></li>`;
  }).join('');
}

function work(x) {
  const w = x.t.work;
  return `<section class="work" id="work">
    <div class="work-head" data-scene="plane" data-hold="-0.1,0"><div class="wrap"><h2>${esc(w.title)}</h2><p>${esc(w.lead)}</p></div></div>
    <div class="wrap jobs" data-scene="plane" data-opacity="0" data-hold="-0.4,0">${FEATURED.map((slug, i) => project(x, slug, i)).join('')}</div>
    <div class="wrap lists" data-scene="plane" data-opacity="0" data-hold="0,0.5">
      <div class="more"><h3>${esc(w.moreTitle)}</h3><ul>${w.more.map((m) => `<li><div>${m.slug ? `<a href="${page(x, casePath(m.slug))}"><strong>${esc(m.title)}</strong></a>` : `<strong>${esc(m.title)}</strong>`}<p>${esc(m.text)}</p></div><p class="tag">${esc(m.status)}</p></li>`).join('')}</ul></div>
      <div class="more" id="github"><h3>${esc(w.github.title)}</h3><p class="more-lead">${esc(w.github.lead)}</p><ul data-repos>${repoList(x, repos)}</ul></div>
    </div>
  </section>`;
}

function journey(x) {
  const j = x.t.journey;
  return `<section class="journey" id="journey" data-scene="braid" data-hold="-0.05,0"><div class="journey-stick">
    <div class="wrap"><h2>${esc(j.title)}</h2></div>
    <ol class="track">${j.items.map((i) => `<li><time>${esc(i.when)}</time><h3>${esc(i.what)}</h3><p class="where">${esc(i.where)}</p><p>${esc(i.note)}</p></li>`).join('')}</ol>
  </div></section>`;
}

function contact(x) {
  const c = x.t.contact, { id } = x;
  const plain = (url) => url.replace(/^https:\/\/(www\.)?/, '');
  return `<section class="contact" id="contact" data-scene="whole" data-hold="-0.15,0"><div class="wrap">
    <h2>${lines(c.title)}</h2>
    <p class="contact-lead">${esc(c.lead)}</p>
    <dl class="ways">
      <div><dt>Email</dt><dd><a href="mailto:${esc(id.email)}">${esc(id.email)}</a></dd></div>
      <div><dt>LinkedIn</dt><dd><a href="${esc(id.linkedin)}" ${out}>${esc(plain(id.linkedin))}</a></dd></div>
      <div><dt>GitHub</dt><dd><a href="${esc(id.github)}" ${out}>${esc(plain(id.github))}</a></dd></div>
      <div><dt>${esc(c.cv)}</dt><dd><a href="${file(x, cvFile('en'))}" download>${esc(c.cvEn)}</a><a href="${file(x, cvFile('zh'))}" download>${esc(c.cvZh)}</a></dd></div>
    </dl>
    <p class="contact-note">${esc(c.note)}</p>
  </div>${still(x, 'whole')}</section>`;
}

export function renderHome(x) {
  const l = x.t.hero.labels, c = x.t.chart;
  const label = (key, text) => `<span data-anchor="${key}">${esc(text)}</span>`;
  return `${header(x, { home: true })}
  <canvas id="network" aria-hidden="true"></canvas>
  <div class="anchors" aria-hidden="true">${l.map((text, i) => label(`venn-${i}`, text)).join('')}${label('finance-portfolio', c.portfolio)}${label('finance-voo', c.voo)}</div>
  <main id="main">${hero(x)}${about(x)}${interests(x)}${work(x)}${journey(x)}${contact(x)}</main>${footer(x)}`;
}
