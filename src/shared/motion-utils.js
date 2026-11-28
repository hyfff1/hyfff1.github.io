import { motion } from '../config/motion.js';

export const isReducedMotion = () => typeof matchMedia !== 'undefined'
  && matchMedia(motion.global.reducedMotion.query).matches;
export const isMobile = () => typeof matchMedia !== 'undefined'
  && matchMedia(`(max-width: ${motion.hero.static.mobileMaxPx}px)`).matches;
export const hasWebGL2 = () => {
  if (typeof document === 'undefined') return false;
  try { return Boolean(document.createElement('canvas').getContext('webgl2')); }
  catch { return false; }
};
export const shouldUseStatic3D = () => isReducedMotion() || isMobile() || !hasWebGL2();

export function isMotionEnabled(id, env = { reducedMotion: false }) {
  if (env.reducedMotion || (typeof window !== 'undefined' && isReducedMotion())) return false;
  const family = { G: 'global', H: 'hero', M: 'body', D: 'desk', O: 'os' }[id[0]];
  return Boolean(family) && motion.registry[id]?.enabled !== false;
}
