# Personal Site Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the approved bilingual Vite portfolio with a four-chapter 3D homepage, interactive 3D desk, standalone desktop OS, static fallbacks, and deployment documentation.

**Architecture:** Three Vite HTML entry points share JSON content and motion configuration. Homepage and desk dynamically import Three.js only on capable desktop browsers; the OS remains a lightweight 2D application. Pure shape, network, localization, and window-state logic is unit-tested, while browser tests cover navigation, fallbacks, and interactions.

**Tech Stack:** Vite 6, native JavaScript ES modules, Three.js 0.174, GSAP 3.12 + ScrollTrigger, Lenis 1.1, Node test runner, Playwright.

## Global Constraints

- Static hosting only: no server, database, API keys, or browser LLM calls.
- All user-facing copy lives in `src/content/content.json` with `zh` and `en`; first visit defaults to English and selection persists in localStorage.
- All G/H/M/D/O motion parameters live in `src/config/motion.js`; reduced motion overrides every enabled flag.
- Below 768px, reduced motion, or missing WebGL2: do not download homepage or desk 3D code.
- Preserve `#f6f5f2`, `#171717`, `#e5484d`, serif display type, and monospace labels.
- Homepage initial payload target ≤ 2 MB; future desk model + textures ≤ 5 MB; device pixel ratio ≤ 2.
- Real metrics that are unavailable remain `[待填]`; sample factor data is always labelled as sample data.
- Use original geometry and SVG icons; no third-party site assets, operating-system themes, or branded models.
- Work on `redesign`; commit after each tested task. Do not push or merge without explicit user request.

---

### Task 1: Vite migration, shared content, motion registry, deployment

**Files:**
- Create: `package.json`, `vite.config.js`, `desk/index.html`, `os/index.html`, `src/content/content.json`, `src/shared/i18n.js`, `src/shared/motion-utils.js`, `src/config/motion.js`, `.github/workflows/deploy.yml`, `tests/content.test.js`, `tests/motion-utils.test.js`
- Modify: `index.html`
- Move: `avatar.jpg` → `public/img/avatar.jpg`; resume DOCX content → `public/resume/LAM_Wan_Fung_Resume_EN.pdf` and `LAM_Wan_Fung_Resume_CN.pdf`

**Interfaces:**
- Produces: `getLanguage()`, `setLanguage(lang)`, `t(path)`, `onLanguageChange(callback)`; `isReducedMotion()`, `isMobile()`, `hasWebGL2()`, `isMotionEnabled(id)`; complete `content` and `motion` exports.

- [ ] **Step 1: Write failing contract tests**

```js
// tests/motion-utils.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { motion } from '../src/config/motion.js';
import { isMotionEnabled } from '../src/shared/motion-utils.js';

test('motion registry exposes every specified family and reduced motion wins', () => {
  for (const family of ['global', 'hero', 'body', 'desk', 'os']) assert.ok(motion[family]);
  assert.equal(isMotionEnabled('H3', { reducedMotion: true }), false);
  assert.equal(isMotionEnabled('G3'), false);
});
```

```js
// tests/content.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import content from '../src/content/content.json' with { type: 'json' };

test('languages have matching key shapes and required identity', () => {
  const keys = (value, prefix = '') => Object.entries(value).flatMap(([key, item]) =>
    item && typeof item === 'object' && !Array.isArray(item)
      ? keys(item, `${prefix}${key}.`) : `${prefix}${key}`).sort();
  assert.deepEqual(keys(content.zh), keys(content.en));
  assert.equal(content.en.identity.name, 'LAM Wan Fung (Eric)');
  assert.match(content.en.hero.role, /Decision Analytics/);
});
```

- [ ] **Step 2: Run tests and confirm missing modules fail**

Run: `node --test tests/content.test.js tests/motion-utils.test.js`  
Expected: FAIL because content and motion modules do not exist.

- [ ] **Step 3: Create the Vite entries and shared modules**

```js
// vite.config.js
import { defineConfig } from 'vite';
import { resolve } from 'node:path';
export default defineConfig({
  build: { rollupOptions: { input: {
    main: resolve(__dirname, 'index.html'),
    desk: resolve(__dirname, 'desk/index.html'),
    os: resolve(__dirname, 'os/index.html')
  } } }
});
```

```js
// src/shared/motion-utils.js
import { motion } from '../config/motion.js';
export const isReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const isMobile = () => matchMedia('(max-width: 767px)').matches;
export const hasWebGL2 = () => !!document.createElement('canvas').getContext('webgl2');
export function isMotionEnabled(id, env = { reducedMotion: false }) {
  if (env.reducedMotion) return false;
  const family = { G: 'global', H: 'hero', M: 'body', D: 'desk', O: 'os' }[id[0]];
  const entry = motion.registry[id];
  return entry?.enabled !== false && Boolean(family);
}
```

Create all registry keys G1–G5, H1–H12, M1–M8, D1–D12, O1–O8 with the defaults copied from `docs/motion-spec.md`; retain the documented grouped aliases used by rendering code. Populate both language objects from the existing site and `docs/plan.md`, with `[待填]` for unknown metrics and no fabricated LinkedIn URL.

- [ ] **Step 4: Add fixed dependencies and deployment**

```json
{
  "scripts": { "dev": "vite", "build": "vite build", "preview": "vite preview", "test": "node --test tests/*.test.js", "test:e2e": "playwright test" },
  "dependencies": { "gsap": "3.12.7", "lenis": "1.1.20", "three": "0.174.0" },
  "devDependencies": { "@playwright/test": "1.51.1", "vite": "6.1.0" }
}
```

The workflow must use `actions/checkout@v4`, `actions/configure-pages@v5`, `actions/upload-pages-artifact@v3`, and `actions/deploy-pages@v4`, with `contents: read`, `pages: write`, and `id-token: write` permissions.

- [ ] **Step 5: Run migration checks and commit**

Run: `npm install && npm test && npm run build`  
Expected: tests PASS; Vite emits `dist/index.html`, `dist/desk/index.html`, and `dist/os/index.html`.

```bash
git add . && git commit -m "feat: migrate portfolio to shared Vite architecture"
```

---

### Task 2: Body layout and G/M microinteractions

**Files:**
- Create: `src/home/main.js`, `src/home/render.js`, `src/home/interactions.js`, `src/home/styles.css`, `tests/home-contract.test.js`, `tests/home.spec.js`
- Modify: `index.html`, `src/content/content.json`

**Interfaces:**
- Consumes: Task 1 content, language, and motion APIs.
- Produces: semantic sections `#about`, `#experience`, `#projects`, `#education`, `#contact`; `initM2Navigation()`, `initM4Reveal()`, `initG4Spotlight()`.

- [ ] **Step 1: Write failing browser contract**

```js
// tests/home.spec.js
import { test, expect } from '@playwright/test';
test('body is bilingual and mobile-safe', async ({ page }) => {
  await page.goto('/#about');
  await expect(page.locator('h1')).toContainText('LAM Wan Fung');
  await page.getByRole('button', { name: '中', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh');
  await page.setViewportSize({ width: 375, height: 812 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
```

- [ ] **Step 2: Run browser test before implementation**

Run: `npx playwright test tests/home.spec.js`  
Expected: FAIL because the redesigned body and shared language controls are not rendered.

- [ ] **Step 3: Render the complete body from JSON**

Use `<div class="layout"><header class="side">…</header><main class="content">…</main></div>`. Render navigation, social links, desk link, skills inline in About, ordered Experience → Projects → Education → Contact, and project fields Problem / Approach / Results / Tech / Link. Quant research is first and displays the research disclaimer.

- [ ] **Step 4: Implement layout and each isolated motion initializer**

```css
@media (min-width: 1024px) {
  .layout { display:grid; grid-template-columns:5fr 7fr; gap:64px; max-width:1200px; margin:auto; padding:0 48px; }
  .side { position:sticky; top:0; height:100vh; padding:96px 0; display:flex; flex-direction:column; justify-content:space-between; }
  .content { padding:96px 0; }
}
.list:hover .item { opacity:.5; }
.list .item:hover { opacity:1; }
.reveal { opacity:0; transform:translateY(12px); }
.reveal.in { opacity:1; transform:none; }
@media (prefers-reduced-motion:reduce) { *,*::before,*::after { animation:none!important; transition:none!important; } .reveal { opacity:1; transform:none; } }
```

Implement G1 Lenis on desktop, G2 page fade, optional G3 cursor (off by default), G4 fine-pointer spotlight, M2 IntersectionObserver navigation, M3 hover dimming, M4 one-time staggered reveal, M5 numeric counting only for real numeric values, M6 link underlines, M7 non-shifting language fade, and M8 thumbnail zoom.

- [ ] **Step 5: Verify and commit**

Run: `npm test && npx playwright test tests/home.spec.js && npm run build`  
Expected: all PASS; 375px has no horizontal overflow.

```bash
git add . && git commit -m "feat: add responsive body and numbered microinteractions"
```

---

### Task 3: Hero scene, coin, unified particles, navigation

**Files:**
- Create: `src/hero/HeroScene.js`, `src/hero/Particles.js`, `src/hero/shapes/coin.js`, `src/hero/shapes/exit.js`, `src/hero/index.js`, `src/hero/styles.css`, `tests/hero-shapes.test.js`
- Modify: `index.html`, `src/home/main.js`, `src/config/motion.js`

**Interfaces:**
- Produces: `createCoinShape(count): Float32Array`, `createExitShape(count): Float32Array`, `Particles.setTargets(name, positions)`, `Particles.update(progress)`, `HeroScene.setProgress(0..1)`.

- [ ] **Step 1: Write failing shape tests**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { createCoinShape } from '../src/hero/shapes/coin.js';
test('coin shape is finite and keeps particle count', () => {
  const points = createCoinShape(4000);
  assert.equal(points.length, 12000);
  assert.ok(points.every(Number.isFinite));
});
```

- [ ] **Step 2: Confirm test fails**

Run: `node --test tests/hero-shapes.test.js`  
Expected: FAIL because shape modules do not exist.

- [ ] **Step 3: Implement deterministic shapes and shared particle buffer**

Generate a seeded coin-surface distribution and radial exit distribution. Use one `THREE.BufferGeometry`, current and target attributes, per-particle delay, `uMorph`, and a shader interpolation controlled by `morph.stagger`; never allocate separate particle systems for chapters.

- [ ] **Step 4: Build the dynamic 3D scene**

Create a 500vh hero, sticky canvas, HTML identity/captions/chapter dots/skip control. `src/hero/index.js` dynamically imports `HeroScene.js` only when desktop + WebGL2 + no reduced motion. Generate a metallic cylinder and canvas LWF bump texture, add RoomEnvironment, mouse tilt damping, idle spin, camera parallax, ScrollTrigger scrub, and IntersectionObserver/visibility render pauses. Fade coin to particles during progress 0.12–0.2.

- [ ] **Step 5: Verify and commit**

Run: `npm test && npm run build` and a desktop Playwright smoke check for skip + chapter buttons.  
Expected: PASS; reversing scroll restores the coin; mobile does not request Three.js chunks.

```bash
git add . && git commit -m "feat: add scroll-driven coin hero and particle morphing"
```

---

### Task 4: Network, bars, surface, and finale

**Files:**
- Create: `src/hero/shapes/network.js`, `bars.js`, `surface.js`, `src/hero/network-model.js`, `src/hero/factor-data.js`, `public/data/factor-sample.json`, `tests/network-model.test.js`, `tests/factor-data.test.js`

**Interfaces:**
- Produces: `createNetworkShape(count, config)`, `createBarsShape(count, config, scores)`, `createSurfaceShape(count, config)`; `createSmallWorld(nodes, k, rewire, seed)`, `breadthFirstOrder(graph, start)`; `loadFactorData()` returning `{data, isSample}`.

- [ ] **Step 1: Write failing deterministic model tests**

```js
test('BFS visits every reachable node once from a clicked source', () => {
  const order = breadthFirstOrder([[1,2],[0,2],[0,1]], 0);
  assert.deepEqual(order, [0,1,2]);
});
test('sample fallback is explicit', async () => {
  const result = await loadFactorData(async () => { throw new Error('offline'); }, async () => ({ updated:'sample', scores:[], nav:[] }));
  assert.equal(result.isSample, true);
});
```

- [ ] **Step 2: Confirm model tests fail, then implement pure models**

Run: `node --test tests/network-model.test.js tests/factor-data.test.js`  
Expected: initial FAIL, then PASS after seeded Watts–Strogatz generation, BFS ordering, fetch validation, and explicit sample fallback.

- [ ] **Step 3: Add chapter visuals and interactions**

Map all particles through network → 8×6 bars → two NAV curves → 60×60 Gaussian surface → exit. Add network LineSegments, transparent raycast nodes, 120ms BFS infection and one autoplay; bar hover lift with ticker/score tooltip; distinct portfolio/VOO lines; a surface ball reaching the highest vertex; pointer ripple; final centered identity and desk CTA. All numeric content comes from JSON or validated response data.

- [ ] **Step 4: Verify reversible chapters and commit**

Run: `npm test && npm run build` plus browser checks for autoplay, tooltip, fallback label, and reverse scrolling.  
Expected: all PASS; all chapters use the same particle geometry.

```bash
git add . && git commit -m "feat: complete data-driven four-chapter hero"
```

---

### Task 5: Static fallback, adaptive quality, social assets

**Files:**
- Create: `public/img/hero-poster.webp`, `public/img/og.png`, `public/img/favicon.svg`, `scripts/generate-assets.py`, `tests/fallback.spec.js`
- Modify: `index.html`, `desk/index.html`, `os/index.html`, `src/hero/HeroScene.js`, `README.md`

- [ ] **Step 1: Write failing fallback tests**

```js
test.use({ viewport: { width: 375, height: 812 }, reducedMotion: 'reduce' });
test('static hero works without downloading Three.js', async ({ page }) => {
  const requests = []; page.on('request', request => requests.push(request.url()));
  await page.goto('/');
  await expect(page.locator('.hero-static')).toBeVisible();
  expect(requests.some(url => /three|HeroScene/.test(url))).toBe(false);
});
```

- [ ] **Step 2: Confirm fallback test fails, then implement**

Use a one-screen four-panel poster with identical captions, static semantic identity and CTA. Generate original 1200×630 Open Graph artwork and favicon. Add hardwareConcurrency/fps quality降级 to `particles.low`, antialias off, pixel ratio cap, resource cleanup, and visibility pause.

- [ ] **Step 3: Verify payload and commit**

Run: `npm test && npx playwright test tests/fallback.spec.js && npm run build`  
Expected: PASS; no 3D request in mobile/reduced-motion tests; record actual bundle sizes in README without inventing device frame rates.

```bash
git add . && git commit -m "feat: add accessible static fallbacks and social assets"
```

---

### Task 6: Desk scene, camera state, CSS3D monitor, props

**Files:**
- Create: `src/desk/main.js`, `src/desk/DeskScene.js`, `src/desk/placeholder.js`, `src/desk/interactions.js`, `src/desk/styles.css`, `src/desk/camera-state.js`, `tests/camera-state.test.js`, `tests/desk.spec.js`
- Modify: `desk/index.html`, `src/config/motion.js`

**Interfaces:**
- Produces: `nextCameraState(state, event)`; named `desk`, `monitor`, `screen_anchor`, `hit_coin`, `hit_notebook`, `hit_mug`, `steam_anchor`, `hit_lamp`, `cam_idle`, `cam_desk`, `cam_monitor`; same-origin messages `{type:'open',app}` and `{type:'escape'}`.

- [ ] **Step 1: Write failing camera state tests**

```js
assert.equal(nextCameraState('IDLE', {type:'START'}), 'DESK');
assert.equal(nextCameraState('DESK', {type:'MONITOR'}), 'MONITOR');
assert.equal(nextCameraState('MONITOR', {type:'ESCAPE'}), 'DESK');
assert.equal(nextCameraState('DESK', {type:'TIMEOUT'}), 'IDLE');
```

- [ ] **Step 2: Confirm failure and implement the state machine**

Run: `node --test tests/camera-state.test.js`  
Expected: FAIL then PASS with LOADING → IDLE → DESK ⇄ MONITOR transitions and 30-second idle timeout.

- [ ] **Step 3: Build the three-layer desk**

Implement CSS3D iframe bottom layer, transparent WebGL middle layer, and soft-light noise overlay. Load GLTF + Draco when available; otherwise build an original named block scene and default cameras. Add 1280×1024 CSS3DObject iframe and NoBlending screen cutout, GSAP camera transitions, constrained OrbitControls, idle orbit, raycast hover labels, coin flip, notebook/mug app messages, steam particles, lamp transition, loading UI, sound switch stub, and permanent Classic view.

- [ ] **Step 4: Verify and commit**

Run: `npm test && npx playwright test tests/desk.spec.js && npm run build`  
Expected: placeholder interactions and Esc pass; mobile/reduced-motion redirects to `/#about` without Three.js.

```bash
git add . && git commit -m "feat: add interactive 3D desk and monitor scene"
```

---

### Task 7: Standalone LWF-OS

**Files:**
- Create: `src/os/main.js`, `src/os/windows.js`, `src/os/apps.js`, `src/os/terminal.js`, `src/os/styles.css`, `tests/window-state.test.js`, `tests/terminal.test.js`, `tests/os.spec.js`
- Modify: `os/index.html`, `src/config/motion.js`

**Interfaces:**
- Produces: `createWindowStore()`, `openApp(app)`, `closeApp(app)`, `minimizeApp(app)`, `focusApp(app)`, `executeCommand(command)`; shared content rendering in every app.

- [ ] **Step 1: Write failing window and terminal tests**

```js
test('one app has one window and focus raises z-index', () => {
  const store = createWindowStore(); store.open('about'); store.open('projects'); store.open('about');
  assert.equal(store.windows.length, 2); assert.equal(store.focused, 'about');
});
test('terminal easter egg opens contact', () => {
  assert.deepEqual(executeCommand('sudo hire-eric'), { action:'open', app:'contact' });
});
```

- [ ] **Step 2: Confirm failure and implement stores/commands**

Run: `node --test tests/window-state.test.js tests/terminal.test.js`  
Expected: FAIL then PASS for open/close/minimize/focus bounds and help/about/projects/contact/clear/lang/sudo/unknown commands.

- [ ] **Step 3: Build the original desktop UI**

Create responsive fixed-ratio 1280×1024 canvas, first-session 1200ms boot, original SVG icons in specified order, taskbar with Hong Kong clock, draggable/focusable/closable/minimizable windows, PDF embed/download, report/runsim fallback states, and live bilingual content. Send pointer/escape messages only to same-origin parent; receive open messages only from same origin. Support Tab/Enter and readable control labels.

- [ ] **Step 4: Verify standalone and embedded behavior, then commit**

Run: `npm test && npx playwright test tests/os.spec.js && npm run build`  
Expected: all apps, every terminal command, keyboard controls, language sync, and prop-triggered messages PASS.

```bash
git add . && git commit -m "feat: build bilingual desktop system with window manager"
```

---

### Task 8: Full acceptance, screenshots, documentation

**Files:**
- Create: `docs/acceptance.md`, `artifacts/home-375.png`, `artifacts/home-768.png`, `artifacts/home-1440.png`, `artifacts/desk-1440.png`, `artifacts/os-1440.png`
- Modify: `README.md`, source files only where a reproduced defect requires a focused fix.

- [ ] **Step 1: Run all automated checks**

Run: `npm test && npx playwright test && npm run build`  
Expected: all tests PASS and all three entries build. Any failure is reproduced and root-caused before a focused fix.

- [ ] **Step 2: Verify every numbered requirement**

Write `docs/acceptance.md` as a table `ID | status | verification | deviation`, covering G1–G5, H1–H12, M1–M8, D1–D12, O1–O8. Do not mark unavailable evidence as passed: baked GLB replacement and real-device FPS remain explicitly unverified until assets/devices exist.

- [ ] **Step 3: Check visuals, links, privacy, and payloads**

Capture the required widths; verify no horizontal overflow, visible keyboard focus, bilingual copy, mailto/GitHub/PDF links, no secrets, and no unused large files. Run Lighthouse if available and record actual scores; otherwise report that scores were not measured rather than guessing.

- [ ] **Step 4: Finish documentation and commit**

README includes setup, content editing, numbered motion tuning, GLB replacement contract, deployment source setting (GitHub Actions), pending real metrics/LinkedIn URL, bundle sizes, and verification commands. Stop every temporary development server before delivery.

```bash
git add . && git commit -m "docs: record acceptance evidence and operating guide"
```
