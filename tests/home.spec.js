import { test, expect } from '@playwright/test';

test('body renders the approved section order and bilingual content', async ({ page }) => {
  await page.goto('/#about');
  await expect(page.locator('.layout .side')).toBeVisible();
  await expect(page.locator('h1')).toContainText('LAM Wan Fung');
  const ids = await page.locator('main.content > section').evaluateAll((sections) => sections.map((section) => section.id));
  expect(ids).toEqual(['about', 'experience', 'projects', 'education', 'contact']);
  await expect(page.locator('#projects .item').first()).toContainText('US Equity Factor');
  await page.getByRole('button', { name: '中', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh');
  await expect(page.locator('#about')).toContainText('更好的决策');
});

test('375px layout has no horizontal overflow and touch targets', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/#about');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const height = await page.getByRole('button', { name: '中', exact: true }).evaluate((element) => element.getBoundingClientRect().height);
  expect(height).toBeGreaterThanOrEqual(44);
});

test('reduced motion leaves all content visible', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#about');
  await expect(page.locator('#projects .item').first()).toBeVisible();
  expect(await page.locator('.reveal').first().evaluate((element) => getComputedStyle(element).opacity)).toBe('1');
});
