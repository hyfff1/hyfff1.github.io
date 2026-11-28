import { test, expect } from '@playwright/test';

test('coin scene renders without browser or resource errors', async ({ page }) => {
  const errors = [];
  const missing = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('response', (response) => { if (response.status() === 404) missing.push(response.url()); });
  await page.goto('/?capture=1');
  await page.waitForFunction(() => window.__SCENE_READY__ === true);
  await page.screenshot({ path: 'artifacts/hero-coin.png' });
  const metrics = await page.evaluate(() => window.__HERO_METRICS__ || null);
  console.log('Hero render metrics:', metrics);
  expect(errors).toEqual([]);
  expect(missing).toEqual([]);
});
