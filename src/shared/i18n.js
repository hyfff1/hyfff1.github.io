import content from '../content/content.json';

const STORAGE_KEY = 'lamwanfung-lang';
let language = 'en';
try { language = localStorage.getItem(STORAGE_KEY) || 'en'; } catch { /* storage is optional */ }
if (!content[language]) language = 'en';

export const getLanguage = () => language;
export const getContent = (lang = language) => content[lang] || content.en;
export const t = (path, vars = {}) => {
  const value = path.split('.').reduce((item, key) => item?.[key], getContent());
  if (typeof value !== 'string') return value;
  return Object.entries(vars).reduce((text, [key, replacement]) => text.replaceAll(`{${key}}`, replacement), value);
};

export function applyLanguage(root = document) {
  const dictionary = getContent();
  root.documentElement.lang = language;
  root.querySelectorAll('[data-i18n]').forEach((element) => {
    const value = t(element.dataset.i18n);
    if (typeof value === 'string') element.textContent = value;
  });
  root.querySelectorAll('[data-lang]').forEach((button) => {
    const active = button.dataset.lang === language;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  root.title = dictionary.meta?.title || root.title;
  const description = root.querySelector('meta[name="description"]');
  if (description && dictionary.meta?.description) description.content = dictionary.meta.description;
}

export function setLanguage(lang, root = document) {
  if (!content[lang]) return;
  language = lang;
  try { localStorage.setItem(STORAGE_KEY, lang); } catch { /* storage is optional */ }
  applyLanguage(root);
  root.dispatchEvent(new CustomEvent('lwf:language', { detail: { lang } }));
}

export function onLanguageChange(callback, root = document) {
  const handler = (event) => callback(event.detail.lang);
  root.addEventListener('lwf:language', handler);
  return () => root.removeEventListener('lwf:language', handler);
}

export function bindLanguageControls(root = document) {
  root.querySelectorAll('[data-lang]').forEach((button) => {
    button.addEventListener('click', () => setLanguage(button.dataset.lang, root));
  });
  applyLanguage(root);
}
