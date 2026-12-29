import '../shared/base.css';
import './styles.css';
import { startPage, updatePage, currentContext } from '../shared/page.js';
import { renderHome, repoList } from '../render/home.js';
import { homePage } from '../render/pages.js';
import { measureStops, sampleStops } from './story.js';
import { fetchRepos, mergeRepos } from '../shared/github.js';
import { motion } from '../config/motion.js';
import curve from '../content/backtest.json';
import saved from '../content/repos.json';

const html = document.documentElement;
const NARROW = '(orientation: portrait), (max-width: 900px) and (min-height: 481px)';
const isNarrow = () => matchMedia(NARROW).matches;
let stops = [], followed = scrollY, scene = null, sceneNarrow = null, travel = 0, repos = saved;

/** Reads the layout again. Called after a render, a resize, or a late font or image. */
function measure() {
  const track = document.querySelector('.track');
  html.classList.toggle('pinned', html.classList.contains('scene') && !isNarrow() && innerHeight >= 620);
  track.style.transform = '';
  travel = html.classList.contains('pinned') ? Math.max(0, track.scrollWidth - innerWidth) : 0;
  document.querySelector('.journey').style.setProperty('--travel', `${travel}px`);
  stops = measureStops();
  if (scene) scene.rooms = isNarrow() ? measureRooms() : null;
  onScroll();
}

/**
 * On upright phones the network sits above or below the words, never behind them.
 * Returns the free space for each shape while its section is held: [top, bottom] in pixels from the top of the screen.
 */
function measureRooms() {
  const bar = document.querySelector('.bar').offsetHeight;
  const rooms = { venn: [document.querySelector('.hero-in').getBoundingClientRect().bottom + scrollY + 34, document.querySelector('.stick').offsetHeight - 30] };
  document.querySelectorAll('.act').forEach((act) => {
    const stick = act.querySelector('.stick'), text = stick.querySelector('.act-text') || stick.firstElementChild;
    const top = stick.offsetHeight - parseFloat(getComputedStyle(stick).paddingBottom) - text.offsetHeight;
    rooms[act.dataset.scene] = [bar + 10, top - 16];
  });
  return rooms;
}

function onScroll() {
  updatePage();
  const middle = innerHeight * 0.45;
  let current = '';
  for (const id of ['about', 'interests', 'work', 'journey', 'contact']) if (document.getElementById(id).getBoundingClientRect().top <= middle) current = id;
  document.querySelectorAll('[data-nav]').forEach((link) => { if (link.dataset.nav === current) link.setAttribute('aria-current', 'true'); else link.removeAttribute('aria-current'); });
}

function moveTrack(y) {
  if (!travel) return;
  const start = document.querySelector('.journey').offsetTop + document.querySelector('#main').offsetTop;
  document.querySelector('.track').style.transform = `translate3d(${(-Math.min(1, Math.max(0, (y - start) / travel)) * travel).toFixed(1)}px,0,0)`;
}

/** The scene asks for this once per frame. The picture trails the scroll slightly, which smooths a mouse wheel. */
function sample(dt) {
  followed += (scrollY - followed) * (1 - Math.exp(-dt * motion.scene.follow));
  if (Math.abs(scrollY - followed) < 0.3) followed = scrollY;
  moveTrack(followed);
  return sampleStops(stops, followed);
}

async function startScene() {
  if (!html.classList.contains('scene')) return;
  const narrow = isNarrow();
  if (scene && sceneNarrow === narrow) return;
  scene?.dispose(); scene = null; sceneNarrow = narrow;
  try {
    const { NetworkScene } = await import('../scene/NetworkScene.js');
    const old = document.querySelector('#network');
    const canvas = old.cloneNode(false); old.replaceWith(canvas);
    scene = new NetworkScene(canvas, { curve, narrow, lite: narrow || matchMedia('(pointer: coarse)').matches, labels: [...document.querySelectorAll('[data-anchor]')], sample });
    canvas.addEventListener('webglcontextlost', (event) => { event.preventDefault(); fallBack(); });
    if (new URLSearchParams(location.search).has('quality')) scene.fixedQuality = true;
    if (narrow) scene.rooms = measureRooms();
    window.__SCENE__ = scene;
  } catch (error) { console.warn('3D is not available here, showing the static pictures.', error); fallBack(); }
}
function fallBack() {
  scene?.stop(); scene = null;
  html.classList.remove('scene');
  measure();
}

/** Asks GitHub for anything newer than the last build. Quietly keeps the saved list if that fails. */
async function refreshRepos() {
  try {
    repos = mergeRepos(saved, await fetchRepos());
    document.querySelector('[data-repos]').innerHTML = repoList(currentContext(), repos);
    measure();
  } catch { /* offline or rate-limited */ }
}

startPage(homePage, () => {
  if (repos !== saved) document.querySelector('[data-repos]').innerHTML = repoList(currentContext(), repos);
  sceneNarrow = null;
  measure();
  startScene();
});

addEventListener('scroll', onScroll, { passive: true });
let width = innerWidth;
addEventListener('resize', () => {
  // Phone browsers fire resize when the address bar hides. Only a real change of width counts there.
  if (isNarrow() && innerWidth === width) return;
  width = innerWidth;
  measure(); scene?.resize(); startScene();
});
addEventListener('load', measure);
document.fonts?.ready.then(measure);
document.addEventListener('visibilitychange', () => { if (document.hidden) scene?.stop(); else scene?.start(); });

const ndc = (event) => [event.clientX / innerWidth * 2 - 1, 1 - event.clientY / innerHeight * 2];
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  addEventListener('pointermove', (event) => scene?.setPointer(...ndc(event)), { passive: true });
  html.addEventListener('pointerleave', () => scene?.clearPointer());
}
addEventListener('click', (event) => {
  if (event.target.closest('a, button') || String(getSelection())) return;
  scene?.pulse(...ndc(event));
});

const watcher = new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) { watcher.disconnect(); refreshRepos(); } }, { rootMargin: '600px' });
watcher.observe(document.querySelector('#github'));

if (html.classList.contains('motion') && !isNarrow()) {
  import('lenis').then(({ default: Lenis }) => {
    const lenis = new Lenis({ lerp: motion.global.smoothScroll.lerp, anchors: { offset: 0 } });
    const step = (time) => { lenis.raf(time); requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}
