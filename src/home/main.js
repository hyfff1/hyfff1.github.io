import './styles.css';
import { renderHome, renderSections } from './render.js';
import { applyLanguage } from '../shared/i18n.js';
import { initHomeGlobals, initM7Language, initSectionEffects } from './interactions.js';

renderHome();
applyLanguage();
initHomeGlobals();
let cleanupSections = initSectionEffects();
initM7Language(() => {
  cleanupSections();
  document.querySelector('main.content').innerHTML = renderSections();
  cleanupSections = initSectionEffects();
});
