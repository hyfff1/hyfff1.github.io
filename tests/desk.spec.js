import { test, expect } from '@playwright/test';

async function waitCamera(page) {
  await page.waitForFunction(async () => {
    const s = window.__DESK_SCENE__;
    const before = s.camera.position.toArray();
    await new Promise((resolve) => setTimeout(resolve, 250));
    return s.camera.position.toArray().every((v, i) => Math.abs(v - before[i]) < 0.005);
  });
}

async function deskObjectPoint(page, name) {
  return page.evaluate((n) => {
    const s = window.__DESK_SCENE__;
    const object = s.model.root.getObjectByName(n);
    const v = object.getWorldPosition(new (object.position.constructor)());
    v.project(s.camera);
    return { x: (v.x * 0.5 + 0.5) * innerWidth, y: (-v.y * 0.5 + 0.5) * innerHeight };
  }, name);
}

async function clickDeskObject(page, name) {
  const point = await deskObjectPoint(page, name);
  await page.mouse.click(point.x, point.y);
}

async function backToDesk(page) {
  await page.keyboard.press('Escape');
  await expect(page.locator('.desk-scene')).toHaveAttribute('data-state', 'DESK');
  await waitCamera(page);
}

test('desk loads the GLB desk scene, enters monitor by clicking the 3D monitor, and returns with Escape', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/desk/');
  await page.waitForFunction(() => window.__DESK_READY__ === true);
  expect(await page.evaluate(() => window.__DESK_MODEL_SOURCE__)).toBe('glb');
  await expect(page.locator('.desk-scene')).toHaveAttribute('data-state', 'IDLE');
  await page.getByRole('button', { name: 'Click anywhere to begin' }).click();
  await expect(page.locator('.desk-scene')).toHaveAttribute('data-state', 'DESK');
  await waitCamera(page);
  expect(await page.locator('.desk-tools').count()).toBe(0);
  const point = await deskObjectPoint(page, 'monitor');
  await page.mouse.move(point.x, point.y);
  await expect(page.locator('.desk-hover')).toBeVisible();
  await expect(page.locator('.desk-hover')).toContainText('Projects');
  await page.mouse.click(point.x, point.y);
  await expect(page.locator('.desk-scene')).toHaveAttribute('data-state', 'MONITOR');
  await expect(page.locator('.desk-monitor-frame')).toBeVisible();
  expect(await page.evaluate(() => window.__DESK_SCENE__.scene.getObjectByName('monitor_screen_cutout').renderOrder)).toBeLessThan(-100);
  await page.keyboard.press('Escape');
  await expect(page.locator('.desk-scene')).toHaveAttribute('data-state', 'DESK');
  expect(errors).toEqual([]);
});

test('3D objects drive coin, notebook, mug and lamp; footer keeps classic and language only', async ({ page }) => {
  await page.goto('/desk/');
  await page.waitForFunction(() => window.__DESK_READY__ === true);
  await page.getByRole('button', { name: 'Click anywhere to begin' }).click();
  await expect(page.locator('.desk-scene')).toHaveAttribute('data-state', 'DESK');
  await waitCamera(page);
  await clickDeskObject(page, 'hit_coin');
  await page.waitForFunction(() => window.__DESK_COIN_FLIPPED__ === true);
  await expect(page.frameLocator('.desk-monitor-frame').locator('.os-window[data-app="runsim"]')).toBeVisible();
  await backToDesk(page);
  await clickDeskObject(page, 'hit_notebook');
  await page.waitForFunction(() => window.__DESK_LAST_MESSAGE__?.app === 'education');
  await expect(page.frameLocator('.desk-monitor-frame').locator('.os-window[data-app="education"]')).toBeVisible();
  await backToDesk(page);
  await clickDeskObject(page, 'hit_mug');
  await page.waitForFunction(() => window.__DESK_LAST_MESSAGE__?.app === 'contact');
  await backToDesk(page);
  await clickDeskObject(page, 'hit_lamp');
  await expect(page.locator('.desk-scene')).toHaveAttribute('data-lamp', 'off');
  expect(await page.locator('.desk-sound').count()).toBe(0);
  await expect(page.getByRole('link', { name: 'Classic view' })).toHaveAttribute('href', '/#about');
  await expect(page.locator('.desk-language button[data-lang="zh"]')).toBeVisible();
  await expect(page.locator('.desk-language button[data-lang="en"]')).toBeVisible();
});

test('a failed 3D load exposes a direct Classic view link', async ({ page }) => {
  await page.route('**/src/desk/DeskScene.js*', (route) => route.abort());
  await page.goto('/desk/');
  await expect(page.locator('.desk-loading')).toHaveClass(/desk-error/);
  await expect(page.locator('.desk-loading a')).toBeVisible();
  await expect(page.locator('.desk-loading a')).toHaveAttribute('href', '/#about');
});

test('idle desk gently floats without leaving the idle state', async ({ page }) => {
  await page.goto('/desk/');
  await page.waitForFunction(() => window.__DESK_READY__ === true);
  await page.evaluate(() => { window.__IDLE_START_Y__ = window.__DESK_SCENE__.model.root.position.y; });
  await page.waitForFunction(() => Math.abs(window.__DESK_SCENE__.model.root.position.y - window.__IDLE_START_Y__) > 0.001);
  await expect(page.locator('.desk-scene')).toHaveAttribute('data-state', 'IDLE');
});

for (const mode of ['mobile', 'reduced-motion', 'no-webgl']) {
  test(`${mode} redirects before downloading desk 3D`, async ({ page }) => {
    const requests = [];
    page.on('request', (request) => requests.push(request.url()));
    if (mode === 'mobile') await page.setViewportSize({ width: 375, height: 812 });
    if (mode === 'reduced-motion') await page.emulateMedia({ reducedMotion: 'reduce' });
    if (mode === 'no-webgl') await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function getContext(type, ...args) {
        return type === 'webgl2' ? null : original.call(this, type, ...args);
      };
    });
    await page.goto('/desk/');
    await page.waitForURL(/\/#about$/);
    expect(requests.some((url) => /three|DeskScene/.test(url))).toBe(false);
  });
}
