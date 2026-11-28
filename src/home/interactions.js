import Lenis from 'lenis';
import { motion } from '../config/motion.js';
import { applyLanguage, setLanguage } from '../shared/i18n.js';
import { isMobile, isMotionEnabled, isReducedMotion } from '../shared/motion-utils.js';

export function initG1SmoothScroll() {
  if (!isMotionEnabled('G1') || isMobile()) return () => {};
  const lenis = new Lenis({ lerp: motion.global.smoothScroll.lerp });
  let frame;
  const raf = (time) => { lenis.raf(time); frame = requestAnimationFrame(raf); };
  frame = requestAnimationFrame(raf);
  return () => { cancelAnimationFrame(frame); lenis.destroy(); };
}

export function initG2PageFade() {
  if (!isMotionEnabled('G2')) return;
  document.body.classList.add('page-enter');
  requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add('page-ready')));
}

export function initG3Cursor() {
  if (!isMotionEnabled('G3') || !matchMedia('(pointer: fine)').matches) return () => {};
  const ring = document.createElement('div');
  const dot = document.createElement('div');
  ring.className = 'cursor-ring'; dot.className = 'cursor-dot';
  document.body.append(ring, dot);
  let x = -50, y = -50, ringX = -50, ringY = -50, frame;
  const move = (event) => { x = event.clientX; y = event.clientY; dot.style.transform = `translate(${x}px,${y}px)`; };
  const tick = () => {
    ringX += (x - ringX) * motion.global.cursor.ringLag;
    ringY += (y - ringY) * motion.global.cursor.ringLag;
    ring.style.transform = `translate(${ringX}px,${ringY}px)`;
    frame = requestAnimationFrame(tick);
  };
  addEventListener('pointermove', move); tick();
  return () => { removeEventListener('pointermove', move); cancelAnimationFrame(frame); ring.remove(); dot.remove(); };
}

export function initG4Spotlight() {
  if (!isMotionEnabled('G4') || !matchMedia('(pointer: fine)').matches) return () => {};
  const move = (event) => {
    document.body.style.setProperty('--x', `${event.clientX}px`);
    document.body.style.setProperty('--y', `${event.clientY}px`);
  };
  addEventListener('pointermove', move, { passive: true });
  return () => removeEventListener('pointermove', move);
}

export function initM2Navigation() {
  const links = [...document.querySelectorAll('.nav a[data-section]')];
  if (!isMotionEnabled('M2')) return () => {};
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((link) => {
        const active = link.dataset.section === entry.target.id;
        link.classList.toggle('active', active);
        if (active) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: motion.body.navigation.rootMargin });
  document.querySelectorAll('main.content section[id]').forEach((section) => observer.observe(section));
  return () => observer.disconnect();
}

export function initM4Reveal() {
  const elements = [...document.querySelectorAll('.reveal')];
  if (!isMotionEnabled('M4')) { elements.forEach((element) => element.classList.add('in')); return () => {}; }
  document.body.classList.add('reveal-ready');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const siblings = [...entry.target.parentElement.children];
      entry.target.style.transitionDelay = `${Math.max(0, siblings.indexOf(entry.target)) * motion.body.reveal.staggerMs}ms`;
      entry.target.classList.add('in');
      observer.unobserve(entry.target);
    });
  }, { threshold: motion.body.reveal.threshold });
  elements.forEach((element) => observer.observe(element));
  return () => observer.disconnect();
}

export function initM5Counters() {
  const elements = [...document.querySelectorAll('[data-count]')];
  if (!isMotionEnabled('M5')) return () => {};
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      const element = entry.target;
      const target = Number(element.dataset.count);
      const decimals = element.dataset.count.split('.')[1]?.length || 0;
      const start = performance.now();
      const tick = (now) => {
        const progress = Math.min(1, (now - start) / motion.body.count.durationMs);
        const eased = 1 - (1 - progress) ** 3;
        element.textContent = (target * eased).toFixed(decimals);
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.5 });
  elements.forEach((element) => observer.observe(element));
  return () => observer.disconnect();
}

export function initM7Language(onChange) {
  let busy = false;
  document.querySelectorAll('[data-lang]').forEach((button) => {
    button.addEventListener('click', () => {
      if (busy || button.getAttribute('aria-pressed') === 'true') return;
      busy = true;
      const duration = isMotionEnabled('M7') ? motion.body.language.fadeMs : 0;
      document.documentElement.classList.add('i18n-switching');
      setTimeout(() => {
        setLanguage(button.dataset.lang);
        applyLanguage();
        onChange();
        requestAnimationFrame(() => {
          document.documentElement.classList.remove('i18n-switching');
          busy = false;
        });
      }, duration);
    });
  });
}

export function initHomeGlobals() {
  const cleanups = [initG1SmoothScroll(), initG3Cursor(), initG4Spotlight()];
  initG2PageFade();
  return () => cleanups.forEach((cleanup) => cleanup?.());
}

export function initSectionEffects() {
  const cleanups = [initM2Navigation(), initM4Reveal(), initM5Counters()];
  return () => cleanups.forEach((cleanup) => cleanup?.());
}

export { isReducedMotion };
