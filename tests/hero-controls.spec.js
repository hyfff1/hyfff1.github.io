import { test, expect } from '@playwright/test';

async function openHero(page) {
  await page.goto('/?capture=1');
  await page.waitForFunction(() => window.__HERO_READY__ === true);
}

async function settle(page, frames = 120) {
  await page.evaluate((count) => { for (let i = 0; i < count; i += 1) window.__HERO_SCENE__.render(0); }, frames);
}

test('H4 parallax: camera follows the pointer within the configured limit, in both directions', async ({ page }) => {
  await openHero(page);
  const read = () => page.evaluate(() => ({ x: window.__HERO_SCENE__.camera.position.x, y: window.__HERO_SCENE__.camera.position.y }));
  await page.mouse.move(1430, 990);
  await settle(page);
  const bottomRight = await read();
  await page.mouse.move(10, 10);
  await settle(page);
  const topLeft = await read();
  expect(bottomRight.x).toBeGreaterThan(0.1);
  expect(topLeft.x).toBeLessThan(-0.1);
  expect(bottomRight.y).toBeLessThan(-0.1);
  expect(topLeft.y).toBeGreaterThan(0.1);
  for (const value of [bottomRight.x, bottomRight.y, topLeft.x, topLeft.y]) expect(Math.abs(value)).toBeLessThanOrEqual(0.15 + 1e-6);
});

test('H9 surface ripple follows the pointer and stays under the 0.15 amplitude limit', async ({ page }) => {
  await openHero(page);
  await page.evaluate(() => window.__seek(0.82));
  const read = () => page.evaluate(() => {
    const u = window.__HERO_SCENE__.particles.material.uniforms;
    return { x: u.uPointer.value.x, z: u.uPointer.value.y, boost: u.uPointerBoost.value, ripple: u.uRipple.value };
  });
  expect((await read()).boost).toBe(0); // 未移動鼠標前不額外起伏
  await page.mouse.move(1300, 800);
  await settle(page);
  const right = await read();
  await page.mouse.move(150, 200);
  await settle(page);
  const left = await read();
  expect(right.x).toBeGreaterThan(1);
  expect(left.x).toBeLessThan(-1);
  expect(right.z).toBeGreaterThan(left.z);
  expect(right.boost).toBeGreaterThan(0);
  expect(right.ripple * (1 + right.boost)).toBeLessThanOrEqual(0.15);
  await page.evaluate(() => window.__seek(0.3));
  expect((await read()).boost).toBe(0); // 離開決策章後不再起伏
});

test('H12 chapter dots jump to their chapter and turn red; the skip link reaches the body', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => window.__HERO_READY__ === true);
  await expect(page.locator('.hero-chapter')).toHaveCount(4);
  for (const index of [2, 3, 1, 0]) {
    await page.locator(`.hero-chapter[data-chapter="${index}"]`).click();
    await expect(page.locator(`[data-caption="${index}"]`)).toHaveClass(/active/, { timeout: 10000 });
    await expect(page.locator(`.hero-chapter[data-chapter="${index}"]`)).toHaveClass(/active/);
    await expect(page.locator('.hero-chapter.active')).toHaveCount(1);
  }
  await expect.poll(() => page.locator('.hero-chapter[data-chapter="0"]').evaluate((element) => getComputedStyle(element, '::after').backgroundColor)).toBe('rgb(229, 72, 77)');
  await page.locator('.hero-skip').click();
  await expect(page).toHaveURL(/#about$/);
});
