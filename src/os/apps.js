export const APP_ORDER = ['about', 'experience', 'projects', 'report', 'runsim', 'resume', 'terminal', 'contact'];
export const WINDOW_APPS = [...APP_ORDER, 'education'];

export function appIcon(app) {
  const shapes = {
    about: '<circle cx="16" cy="11" r="5"/><path d="M5 29c1-7 6-10 11-10s10 3 11 10"/>',
    experience: '<rect x="4" y="8" width="24" height="20" rx="3"/><path d="M11 8V4h10v4M4 15h24M13 20h6"/>',
    projects: '<path d="M4 8h10l3 4h11v16H4z"/><path d="M9 20h14M9 24h9"/>',
    report: '<path d="M5 28V5h22v23zM9 23l5-6 4 3 5-9"/><path d="M9 11h4"/>',
    runsim: '<circle cx="16" cy="16" r="12"/><path d="M16 8v8l6 4M4 16h4M24 16h4"/>',
    resume: '<path d="M7 3h13l6 6v20H7zM20 3v7h6"/><path d="M11 16h11M11 21h11M11 26h7"/>',
    terminal: '<rect x="3" y="5" width="26" height="22" rx="3"/><path d="M8 12l5 4-5 4M15 21h8"/>',
    contact: '<rect x="3" y="6" width="26" height="20" rx="3"/><path d="M4 8l12 10L28 8"/>',
    education: '<path d="M3 12l13-7 13 7-13 7zM8 16v8c5 4 11 4 16 0v-8M28 13v10"/>',
  };
  return `<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${shapes[app] || shapes.about}</svg>`;
}

export function renderApp(app, c, lang = 'en') {
  if (app === 'about') return `<div class="os-article"><p class="os-kicker">${c.about.kicker}</p><h2>${c.about.title}</h2><p class="os-lead">${c.about.lead}</p><dl><dt>${c.about.locationLabel}</dt><dd>${c.identity.location}</dd><dt>${c.about.languagesLabel}</dt><dd>${c.about.languages}</dd></dl><h3>${c.about.skillsLabel}</h3>${c.about.skills.map((skill) => `<section class="os-skill"><strong>${skill.name}</strong><p>${skill.items}</p></section>`).join('')}</div>`;
  if (app === 'experience') return `<div class="os-article"><p class="os-kicker">${c.experience.kicker}</p>${c.experience.items.map((item) => `<article class="os-entry"><time>${item.date}</time><h3>${item.title}</h3><p>${item.type}</p><ul>${item.bullets.map((bullet) => `<li>${bullet}</li>`).join('')}</ul></article>`).join('')}</div>`;
  if (app === 'projects') return `<div class="os-article"><p class="os-kicker">${c.projects.kicker}</p><h2>${c.projects.title}</h2><p>${c.projects.subtitle}</p>${c.projects.items.map((item) => `<article class="os-project"><p class="os-kicker">${item.tag}</p><h3>${item.title}</h3><h4>${c.projects.problem}</h4><p>${item.problem}</p><h4>${c.projects.approach}</h4><p>${item.approach}</p><dl class="os-metrics">${item.metrics.map((metric) => `<div><dt>${metric.label}</dt><dd>${metric.value}</dd></div>`).join('')}</dl><div class="os-tags">${item.tech.map((tech) => `<span>${tech}</span>`).join('')}</div>${item.url ? `<a href="${item.url}" target="_blank" rel="noreferrer">${c.projects.link}</a>` : ''}</article>`).join('')}<p class="os-note">${c.projects.disclaimer}</p></div>`;
  if (app === 'education') return `<div class="os-article"><p class="os-kicker">${c.education.kicker}</p><h2>${c.education.title}</h2>${c.education.items.map((item) => `<article class="os-entry"><time>${item.date}</time><h3>${item.school}</h3><p>${item.degree}</p></article>`).join('')}</div>`;
  if (app === 'contact') return `<div class="os-article os-contact"><p class="os-kicker">${c.contact.kicker}</p><h2>${c.contact.title}</h2><p class="os-lead">${c.contact.lead}</p><a class="os-primary" href="mailto:${c.identity.email}">${c.contact.email}</a><a href="${c.identity.github}" target="_blank" rel="noreferrer">${c.contact.github}</a><p>${c.contact.note}</p></div>`;
  if (app === 'resume') {
    const path = `/resume/LAM_Wan_Fung_Resume_${lang === 'zh' ? 'CN' : 'EN'}.pdf`;
    return `<div class="os-resume"><div class="os-resume-actions"><a class="os-primary" href="${path}" download>${c.os.download}</a></div><embed src="${path}" type="application/pdf" title="${c.os.apps.resume}"></div>`;
  }
  if (app === 'report') return `<div class="os-fallback"><p class="os-kicker">${c.os.apps.report}</p><h2>${c.os.apps.report}</h2><p>${c.os.reportUnavailable}</p><a class="os-primary" href="${c.projects.items[0].url}" target="_blank" rel="noreferrer">${c.projects.link}</a></div>`;
  if (app === 'runsim') return `<div class="os-fallback"><p class="os-kicker">72 HOURS / DECISION MODEL</p><h2>${c.os.runsimTitle}</h2><div class="os-run-graphic" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><p>${c.os.runsimBody}</p></div>`;
  if (app === 'terminal') return `<div class="terminal"><div class="terminal-output" role="log" aria-live="polite"></div><form class="terminal-form"><label class="sr-only" for="terminal-input">Terminal command</label><span aria-hidden="true">eric@lwf:~$</span><input id="terminal-input" name="command" autocomplete="off" spellcheck="false" aria-label="Terminal command" placeholder="${c.os.terminalHint}"><i class="terminal-cursor" aria-hidden="true"></i></form></div>`;
  return `<div class="os-fallback"><p>${c.os.unknown}</p></div>`;
}
