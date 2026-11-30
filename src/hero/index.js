import './styles.css';
import { motion } from '../config/motion.js';
import { getContent, getLanguage } from '../shared/i18n.js';
import { shouldUseStatic3D, isReducedMotion } from '../shared/motion-utils.js';

function shell(forceStatic = false) {
  const c = getContent();
  const lite = forceStatic || shouldUseStatic3D();
  return `<section class="hero-experience ${lite ? 'hero-static' : ''}" style="height:${lite ? 'auto' : `${motion.hero.heightVh}vh`}" aria-label="${c.hero.eyebrow}">
    <div class="hero-sticky">
      ${lite ? '<div class="hero-static-art" aria-hidden="true"></div>' : '<canvas id="hero-canvas" aria-hidden="true"></canvas>'}
      <a class="hero-resume" href="/resume/LAM_Wan_Fung_Resume_${getLanguage() === 'zh' ? 'CN' : 'EN'}.pdf" download>${c.nav.resume} ↓</a>
      <div class="hero-identity"><p class="eyebrow">${c.hero.eyebrow}</p><p class="hero-name">${c.identity.name}</p><p class="role">${c.hero.role}</p></div>
      <div class="hero-caption">${c.hero.chapters.map((chapter, index) => `<div class="hero-caption-item ${lite || index === 0 ? 'active' : ''}" data-caption="${index}"><span>${chapter.label}</span><p>${chapter.caption}</p>${chapter.id === 'bars' ? '<div class="hero-data-note" data-factor-note hidden></div>' : ''}</div>`).join('')}</div>
      ${lite ? '' : `<button class="hero-network-action" type="button" hidden>${c.hero.playRumor}</button><div id="hero-tooltip" role="status" hidden></div><a class="hero-skip" href="#about">${c.hero.skip}</a><nav class="hero-chapters" aria-label="${c.hero.eyebrow}">${c.hero.chapters.map((chapter, index) => `<button class="hero-chapter ${index === 0 ? 'active' : ''}" type="button" data-chapter="${index}" aria-label="${chapter.label}"></button>`).join('')}</nav><div class="hero-scroll">${c.hero.scroll} ↓</div>`}
      <div class="hero-final ${lite ? 'active' : ''}"><h2>${c.hero.tagline}</h2><a class="button" href="/desk/">${c.hero.enterDesk}</a></div>
    </div>
  </section>`;
}

export function initHero() {
  const root = document.querySelector('#hero-root');
  const staticMode = shouldUseStatic3D();
  root.innerHTML = shell(staticMode);
  const hero = root.querySelector('.hero-experience');
  let scene;
  let cancelled = false;
  window.__HERO_READY__ = false;
  window.__SCENE_READY__ = false;

  const updateChapter = (index) => {
    root.querySelectorAll('[data-caption]').forEach((caption) => caption.classList.toggle('active', Number(caption.dataset.caption) === Math.min(index, 3)));
    root.querySelectorAll('[data-chapter]').forEach((button) => button.classList.toggle('active', Number(button.dataset.chapter) === Math.min(index, 3)));
    root.querySelector('.hero-final')?.classList.toggle('active', index >= 4);
    const networkAction = root.querySelector('.hero-network-action');
    if (networkAction) networkAction.hidden = index !== 1;
  };

  root.querySelectorAll('[data-chapter]').forEach((button) => {
    button.addEventListener('click', () => {
      const id = getContent().hero.chapters[Number(button.dataset.chapter)].id;
      const start = motion.hero.chapters[id][0];
      const scrollable = hero.offsetHeight - innerHeight;
      scrollTo({ top: hero.offsetTop + scrollable * start, behavior: isReducedMotion() ? 'auto' : 'smooth' });
    });
  });

  if (!staticMode) {
    import('./HeroScene.js').then(({ HeroScene }) => {
      if (cancelled) return;
      scene = new HeroScene(root.querySelector('#hero-canvas'), hero, updateChapter);
    }).catch((error) => {
      console.error('Hero scene failed; switching to static content.', error);
      window.__SCENE_ERROR__ = error.message;
      root.innerHTML = shell(true);
      window.__HERO_READY__ = true;
      window.__SCENE_READY__ = true;
    });
  } else {
    window.__SCENE_READY__ = true;
  }

  return () => { cancelled = true; scene?.dispose(); root.innerHTML = ''; };
}
