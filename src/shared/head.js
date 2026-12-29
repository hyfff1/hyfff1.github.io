// Runs inline, before the first paint, so the right layout shows straight away.
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  root.classList.add('motion');
  const saving = navigator.connection && navigator.connection.saveData;
  const weak = navigator.deviceMemory && navigator.deviceMemory < 2;
  if (!root.hasAttribute('data-scene-page') || saving || weak) return;
  try { if (document.createElement('canvas').getContext('webgl2')) root.classList.add('scene'); } catch { /* the static pictures stay */ }
})();
