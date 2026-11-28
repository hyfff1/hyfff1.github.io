import { test, expect } from '@playwright/test';

test('desk loads named placeholder scene, enters monitor, and returns with Escape', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/desk/');
  await page.waitForFunction(() => window.__DESK_READY__ === true);
  expect(await page.evaluate(() => window.__DESK_MODEL_SOURCE__)).toBe('placeholder');
  await expect(page.locator('.desk-scene')).toHaveAttribute('data-state', 'IDLE');
  await page.getByRole('button', { name: 'Click anywhere to begin' }).click();
  await expect(page.locator('.desk-scene')).toHaveAttribute('data-state', 'DESK');
  await expect(page.locator('[data-desk-action="monitor"]')).toBeVisible();
  await page.locator('[data-desk-action="monitor"]').click();
  await expect(page.locator('.desk-scene')).toHaveAttribute('data-state', 'MONITOR');
  await expect(page.locator('.desk-monitor-frame')).toBeVisible();
  expect(await page.evaluate(() => window.__DESK_SCENE__.scene.getObjectByName('monitor_screen_cutout').renderOrder)).toBeLessThan(-100);
  await page.keyboard.press('Escape');
  await expect(page.locator('.desk-scene')).toHaveAttribute('data-state', 'DESK');
  expect(errors).toEqual([]);
});

test('coin, notebook, mug, lamp, sound and classic controls remain usable', async ({ page }) => {
  await page.goto('/desk/');
  await page.waitForFunction(() => window.__DESK_READY__ === true);
  await page.getByRole('button', { name: 'Click anywhere to begin' }).click();
  await page.locator('[data-desk-action="coin"]').click();
  await page.waitForFunction(() => window.__DESK_COIN_FLIPPED__ === true);
  await expect(page.frameLocator('.desk-monitor-frame').locator('.os-window[data-app="runsim"]')).toBeVisible();
  await page.locator('[data-desk-action="notebook"]').click();
  await page.waitForFunction(() => window.__DESK_LAST_MESSAGE__?.app === 'education');
  await expect(page.frameLocator('.desk-monitor-frame').locator('.os-window[data-app="education"]')).toBeVisible();
  await page.frameLocator('.desk-monitor-frame').locator('.os-window[data-app="education"] [data-window-close]').focus();
  await page.keyboard.press('Escape');
  await expect(page.locator('.desk-scene')).toHaveAttribute('data-state', 'DESK');
  await page.locator('[data-desk-action="mug"]').click();
  await page.waitForFunction(() => window.__DESK_LAST_MESSAGE__?.app === 'contact');
  await page.locator('[data-desk-action="lamp"]').click();
  await expect(page.locator('.desk-scene')).toHaveAttribute('data-lamp', 'off');
  await expect(page.getByRole('button', { name: 'Sound off' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Classic view' })).toHaveAttribute('href', '/#about');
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
