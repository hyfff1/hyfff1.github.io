import './styles.css';
import { renderHome, renderSections } from './render.js';
import { applyLanguage } from '../shared/i18n.js';
import { initHomeGlobals, initM7Language, initSectionEffects } from './interactions.js';
import { initHero } from '../hero/index.js';

renderHome();
applyLanguage();
initHomeGlobals();
let cleanupHero = initHero();
let cleanupSections = initSectionEffects();
initM7Language(() => {
  cleanupSections();
  cleanupHero();
  document.querySelector('main.content').innerHTML = renderSections();
  cleanupHero = initHero();
  cleanupSections = initSectionEffects();
});
