import { test, expect } from '@playwright/test';

const SECTIONS = ['about', 'experience', 'projects', 'education', 'contact'];

async function openBody(page) {
  await page.goto('/#about');
  await page.waitForSelector('main.content section#about');
}

test('M2 navigation highlights the current section and stretches its line from 32px to 64px', async ({ page }) => {
  await openBody(page);
  for (const id of SECTIONS) {
    await page.evaluate((target) => document.getElementById(target).scrollIntoView({ behavior: 'instant', block: 'start' }), id);
    await expect(page.locator(`.nav a[data-section="${id}"]`)).toHaveClass(/active/);
    await expect(page.locator('.nav a.active')).toHaveCount(1);
    await expect(page.locator(`.nav a[data-section="${id}"]`)).toHaveAttribute('aria-current', 'location');
    await expect.poll(() => page.locator(`.nav a[data-section="${id}"] .nav-line`).evaluate((el) => Math.round(el.getBoundingClientRect().width))).toBe(64);
    const others = SECTIONS.filter((other) => other !== id);
    for (const other of others) {
      expect(await page.locator(`.nav a[data-section="${other}"] .nav-line`).evaluate((el) => Math.round(el.getBoundingClientRect().width))).toBe(32);
    }
  }
});

test('M3 hovering a card dims the others to 0.5, whitens the current card and nudges the arrow', async ({ page }) => {
  await openBody(page);
  const items = page.locator('#experience .item');
  await items.nth(1).scrollIntoViewIfNeeded();
  await items.nth(1).hover();
  await expect.poll(() => items.nth(0).evaluate((el) => Number(getComputedStyle(el).opacity))).toBeCloseTo(0.5, 1);
  await expect.poll(() => items.nth(1).evaluate((el) => Number(getComputedStyle(el).opacity))).toBe(1);
  await expect.poll(() => items.nth(1).evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgb(252, 251, 248)');
  const project = page.locator('#projects .project-item').first();
  await project.scrollIntoViewIfNeeded();
  await project.hover();
  await expect.poll(() => project.locator('.project-arrow').evaluate((el) => getComputedStyle(el).transform)).toBe('matrix(1, 0, 0, 1, 2, -2)');
});

test('M6 text links draw their underline left to right on hover', async ({ page }) => {
  await openBody(page);
  const link = page.locator('.resume-links .text-link').first();
  await link.scrollIntoViewIfNeeded();
  const scale = () => link.evaluate((el) => Number(getComputedStyle(el, '::after').transform.match(/matrix\(([-\d.e]+)/)[1]));
  await page.mouse.move(2, 2);
  await expect.poll(scale).toBe(0);
  const origin = await link.evaluate((el) => getComputedStyle(el, '::after').transformOrigin.split(' ')[0]);
  expect(origin).toBe('0px'); // 從左端開始畫
  await link.hover();
  await expect.poll(scale).toBe(1);
});

test('M6 touch devices keep the underline always visible', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  await openBody(page);
  const link = page.locator('.resume-links .text-link').first();
  expect(await link.evaluate((el) => getComputedStyle(el, '::after').transform)).toBe('matrix(1, 0, 0, 1, 0, 0)');
  await context.close();
});

test('M8 project thumbnail loads, rests at 0.92 opacity and scales 1.03 on hover', async ({ page }) => {
  await openBody(page);
  const project = page.locator('#projects .project-item').first();
  const thumb = project.locator('.project-thumb');
  await expect(thumb).toHaveCount(1);
  await thumb.scrollIntoViewIfNeeded();
  await expect.poll(() => thumb.evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true);
  await page.mouse.move(2, 2);
  await expect.poll(() => thumb.evaluate((el) => Number(getComputedStyle(el).opacity))).toBeCloseTo(0.92, 2);
  await project.hover();
  await expect.poll(() => thumb.evaluate((el) => Number(getComputedStyle(el).opacity))).toBe(1);
  await expect.poll(() => thumb.evaluate((el) => Number(getComputedStyle(el).transform.match(/matrix\(([-\d.]+)/)[1]))).toBeCloseTo(1.03, 2);
});

test('G4 spotlight follows the pointer on the home page', async ({ page }) => {
  await openBody(page);
  await page.mouse.move(321, 234);
  await expect.poll(() => page.evaluate(() => document.body.style.getPropertyValue('--x'))).toBe('321px');
  expect(await page.evaluate(() => document.body.style.getPropertyValue('--y'))).toBe('234px');
});
