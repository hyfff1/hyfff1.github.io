import { getContent } from '../shared/i18n.js';

const escapeHtml = (value = '') => String(value).replace(/[&<>'"]/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;',
}[char]));

const icons = {
  github: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.87c-2.78.6-3.37-1.18-3.37-1.18-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.56-1.11-4.56-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.03A9.56 9.56 0 0 1 12 6.82c.85 0 1.71.11 2.51.34 1.91-1.3 2.75-1.03 2.75-1.03.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85V21c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"/></svg>',
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
  linkedin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.98 3.5a2.49 2.49 0 1 1 0 4.98 2.49 2.49 0 0 1 0-4.98ZM3 9.75h3.96V21H3V9.75Zm6.75 0h3.79v1.54h.05c.53-1 1.82-2.05 3.75-2.05 4.01 0 4.75 2.64 4.75 6.07V21h-3.96v-5.02c0-1.2-.02-2.74-1.67-2.74-1.67 0-1.93 1.3-1.93 2.65V21H9.75V9.75Z"/></svg>',
};

const linkedinLink = (c, className = '') => c.identity.linkedin
  ? `<a ${className ? `class="${className}" ` : ''}href="${escapeHtml(c.identity.linkedin)}" target="_blank" rel="noopener" aria-label="LinkedIn">${className ? escapeHtml(c.contact.linkedin) : icons.linkedin}</a>`
  : '';

const sectionHead = (section) => `<p class="kicker">${escapeHtml(section.kicker)}</p><h2>${escapeHtml(section.title)}</h2>`;

function renderSide(c) {
  const nav = ['about', 'experience', 'projects', 'education', 'contact'];
  return `<header class="side">
    <div class="side-intro">
      <p class="eyebrow" data-i18n="hero.eyebrow">${escapeHtml(c.hero.eyebrow)}</p>
      <h1 data-i18n="identity.name">${escapeHtml(c.identity.name)}</h1>
      <p class="role" data-i18n="identity.role">${escapeHtml(c.identity.role)}</p>
      <p class="tagline" data-i18n="identity.tagline">${escapeHtml(c.identity.tagline)}</p>
      <div class="side-resume">
        <span class="side-resume-label" data-i18n="nav.resume">${escapeHtml(c.nav.resume)}</span>
        <a class="button primary" href="/resume/LAM_Wan_Fung_Resume_EN.pdf" download aria-label="Download English résumé">EN ↓</a>
        <a class="button" href="/resume/LAM_Wan_Fung_Resume_CN.pdf" download aria-label="下载中文简历">中文 ↓</a>
      </div>
    </div>
    <nav class="nav" aria-label="${escapeHtml(c.nav.primary)}">
      ${nav.map((id) => `<a href="#${id}" data-section="${id}"><span class="nav-line"></span><span data-i18n="nav.${id}">${escapeHtml(c.nav[id])}</span></a>`).join('')}
    </nav>
    <div class="side-bottom">
      <a class="desk-link text-link" href="/desk/" data-i18n="nav.desk">${escapeHtml(c.nav.desk)}</a>
      <div class="side-utilities">
        <div class="socials">
          <a href="${escapeHtml(c.identity.github)}" target="_blank" rel="noopener" aria-label="GitHub">${icons.github}</a>
          <a href="mailto:${escapeHtml(c.identity.email)}" aria-label="${escapeHtml(c.contact.email)}">${icons.mail}</a>
          ${linkedinLink(c)}
        </div>
        <div class="lang-switch" role="group" aria-label="${escapeHtml(c.nav.language)}">
          <button type="button" data-lang="zh" aria-pressed="false">中</button>
          <button type="button" data-lang="en" aria-pressed="true">EN</button>
        </div>
      </div>
    </div>
  </header>`;
}

function renderAbout(c) {
  return `<section id="about" class="section">${sectionHead(c.about)}
    <p class="lead">${escapeHtml(c.about.lead)}</p>
    <div class="about-meta"><span>${escapeHtml(c.about.locationLabel)} · ${escapeHtml(c.identity.location)}</span><span>${escapeHtml(c.about.languages)}</span></div>
    <div class="skills"><h3>${escapeHtml(c.about.skillsLabel)}</h3>${c.about.skills.map((group) => `<div class="skill-row"><strong>${escapeHtml(group.name)}</strong><span>${escapeHtml(group.items)}</span></div>`).join('')}</div>
  </section>`;
}

function renderExperience(c) {
  return `<section id="experience" class="section">${sectionHead(c.experience)}<div class="list">
    ${c.experience.items.map((item) => `<article class="item reveal"><div class="item-meta"><time>${escapeHtml(item.date)}</time><span>${escapeHtml(item.type)}</span></div><div class="item-body"><h3>${escapeHtml(item.title)}</h3><ul>${item.bullets.map((bullet) => `<li>${escapeHtml(bullet)}</li>`).join('')}</ul></div></article>`).join('')}
  </div></section>`;
}

function renderProjects(c) {
  return `<section id="projects" class="section">${sectionHead(c.projects)}<p class="section-subtitle">${escapeHtml(c.projects.subtitle)}</p><div class="list">
    ${c.projects.items.map((item, index) => {
      const tag = item.url ? 'a' : 'article';
      const attrs = item.url ? `href="${escapeHtml(item.url)}" target="_blank" rel="noopener"` : '';
      return `<${tag} class="item project-item reveal" ${attrs}>
        <div class="project-top"><span class="project-tag">${escapeHtml(item.tag)}</span><span class="project-arrow" aria-hidden="true">${item.url ? '↗' : ''}</span></div>
        <h3>${escapeHtml(item.title)}</h3>
        ${item.image ? `<img class="project-thumb" src="${escapeHtml(item.image)}" alt="" loading="lazy" width="800" height="420">` : ''}
        <dl class="project-story"><div><dt>${escapeHtml(c.projects.problem)}</dt><dd>${escapeHtml(item.problem)}</dd></div><div><dt>${escapeHtml(c.projects.approach)}</dt><dd>${escapeHtml(item.approach)}</dd></div></dl>
        <div class="metrics" aria-label="${escapeHtml(c.projects.results)}">${item.metrics.map((metric) => {
          const numeric = /^-?\d+(\.\d+)?$/.test(metric.value);
          return `<div><span class="metric-value" ${numeric ? `data-count="${escapeHtml(metric.value)}"` : ''}>${escapeHtml(metric.value)}</span><span class="metric-label">${escapeHtml(metric.label)}</span></div>`;
        }).join('')}</div>
        <div class="tech-list">${item.tech.map((tech) => `<span>${escapeHtml(tech)}</span>`).join('')}</div>
        ${item.url ? `<span class="text-link project-link">${escapeHtml(c.projects.link)}</span>` : ''}
        ${index === 0 ? `<p class="disclaimer">${escapeHtml(c.projects.disclaimer)}</p>` : ''}
      </${tag}>`;
    }).join('')}
  </div></section>`;
}

function renderEducation(c) {
  return `<section id="education" class="section">${sectionHead(c.education)}<div class="list">
    ${c.education.items.map((item) => `<article class="item education-item reveal"><div class="item-meta"><span>${escapeHtml(item.date)}</span></div><div class="item-body"><h3>${escapeHtml(item.school)}</h3><p>${escapeHtml(item.degree)}</p></div></article>`).join('')}
  </div></section>`;
}

function renderContact(c) {
  return `<section id="contact" class="section contact-section">${sectionHead(c.contact)}<p class="lead">${escapeHtml(c.contact.lead)}</p>
    <div class="contact-links"><a class="button primary" href="mailto:${escapeHtml(c.identity.email)}">${escapeHtml(c.contact.email)}</a><a class="button" href="${escapeHtml(c.identity.github)}" target="_blank" rel="noopener">${escapeHtml(c.contact.github)}</a>${linkedinLink(c, 'button')}</div>
    <div class="resume-links"><a class="text-link" href="/resume/LAM_Wan_Fung_Resume_EN.pdf" download>${escapeHtml(c.contact.resumeEn)}</a><a class="text-link" href="/resume/LAM_Wan_Fung_Resume_CN.pdf" download>${escapeHtml(c.contact.resumeCn)}</a></div>
    <p class="contact-note">${escapeHtml(c.contact.note)}</p><footer>${escapeHtml(c.footer.rights)}</footer>
  </section>`;
}

export function renderSections() {
  const c = getContent();
  return `${renderAbout(c)}${renderExperience(c)}${renderProjects(c)}${renderEducation(c)}${renderContact(c)}`;
}

export function renderHome() {
  const c = getContent();
  document.querySelector('#app').innerHTML = `<div class="layout">${renderSide(c)}<main class="content" id="top">${renderSections()}</main></div>`;
}
