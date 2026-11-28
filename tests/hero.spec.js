import { test, expect } from '@playwright/test';

test('desktop hero loads WebGL, chapter controls, and skip link', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('.hero-experience')).toBeVisible();
  await expect(page.locator('.hero-chapter')).toHaveCount(4);
  await expect(page.locator('#hero-canvas')).toBeVisible();
  await page.waitForFunction(() => window.__HERO_READY__ === true, { timeout: 15000 });
  await page.getByRole('link', { name: /Skip animation/ }).click();
  await expect(page.locator('#about')).toBeInViewport({ ratio: 0.05 });
  expect(errors).toEqual([]);
});
