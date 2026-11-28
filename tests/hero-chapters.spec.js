import { test, expect } from '@playwright/test';

test('all hero chapters, network playback, sample label, and finale are reachable', async ({ page }) => {
  await page.goto('/?capture=1');
  await page.waitForFunction(() => window.__HERO_READY__ === true);
  await expect(page.locator('.hero-scroll')).toBeVisible();
  await page.evaluate(() => window.__seek(0.32));
  await expect(page.locator('.hero-scroll')).toBeHidden();
  await page.evaluate(() => window.__seek(0));
  await expect(page.locator('.hero-scroll')).toBeVisible();
  await page.evaluate(() => window.__seek(0.32));
  await expect(page.locator('[data-caption="1"]')).toHaveClass(/active/);
  await page.getByRole('button', { name: 'Play rumor spread' }).click();
  await page.waitForFunction(() => window.__NETWORK_INFECTED__ > 0);
  await page.evaluate(() => window.__seek(0.56));
  await expect(page.locator('[data-caption="2"]')).toHaveClass(/active/);
  await expect(page.locator('[data-factor-note]')).toContainText(/Sample data|Data updated/);
  await page.evaluate(() => window.__seek(0.82));
  await expect(page.locator('[data-caption="3"]')).toHaveClass(/active/);
  await page.evaluate(() => window.__seek(0.96));
  await expect(page.locator('.hero-final')).toHaveClass(/active/);
});
