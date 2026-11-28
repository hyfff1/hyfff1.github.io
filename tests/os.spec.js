import { test, expect } from '@playwright/test';

async function gotoOS(page) {
  await page.addInitScript(() => sessionStorage.setItem('lwf-os-booted', '1'));
  await page.goto('/os/');
  await page.waitForFunction(() => window.__OS_READY__ === true);
}

test('boot, original icons, unique windows, minimize, focus and close work', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/os/');
  await expect(page.locator('.os-boot')).toBeVisible();
  await expect(page.locator('.os-boot')).toBeHidden({ timeout: 5000 });
  await expect(page.locator('.os-icon')).toHaveCount(8);
  await page.getByRole('button', { name: 'About me', exact: true }).dblclick();
  await expect(page.locator('.os-window[data-app="about"]')).toBeVisible();
  await page.getByRole('button', { name: 'Projects', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.os-window')).toHaveCount(2);
  expect(await page.evaluate(() => window.__OS_STORE__.focused)).toBe('projects');
  await page.locator('.os-window[data-app="projects"] [data-window-minimize]').click();
  await expect(page.locator('.os-window[data-app="projects"]')).toBeHidden();
  await page.locator('[data-taskbar-app="projects"]').click();
  await expect(page.locator('.os-window[data-app="projects"]')).toBeVisible();
  await page.locator('.os-window[data-app="projects"] [data-window-close]').click();
  await expect(page.locator('.os-window[data-app="projects"]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('terminal supports help, unknown, easter egg, language and clear', async ({ page }) => {
  await gotoOS(page);
  await page.getByRole('button', { name: 'Terminal', exact: true }).dblclick();
  const input = page.getByRole('textbox', { name: 'Terminal command' });
  await input.fill('help');
  await input.press('Enter');
  await expect(page.locator('.terminal-output')).toContainText('help · about · projects');
  await input.fill('unknown');
  await input.press('Enter');
  await expect(page.locator('.terminal-output')).toContainText('Unknown command');
  await input.fill('sudo hire-eric');
  await input.press('Enter');
  await expect(page.locator('.os-window[data-app="contact"]')).toBeVisible();
  await input.fill('lang');
  await input.press('Enter');
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh');
  await input.fill('clear');
  await input.press('Enter');
  await expect(page.locator('.terminal-output')).toBeEmpty();
});

test('resume, report and runsim have usable content without failed embeds', async ({ page }) => {
  const failed = [];
  page.on('response', (response) => { if (response.status() >= 400) failed.push(response.url()); });
  await gotoOS(page);
  await page.getByRole('button', { name: 'Résumé.pdf', exact: true }).dblclick();
  await expect(page.locator('embed[type="application/pdf"]')).toHaveAttribute('src', /Resume_EN\.pdf$/);
  await page.getByRole('link', { name: 'Download résumé' }).click();
  await page.getByRole('button', { name: 'Factor weekly', exact: true }).dblclick();
  await expect(page.locator('.os-window[data-app="report"]')).toContainText('temporarily unavailable');
  await expect(page.locator('.os-window[data-app="report"] a')).toHaveAttribute('href', 'https://github.com/hyfff1/quant-factor-weekly');
  await page.getByRole('button', { name: 'Run simulator', exact: true }).dblclick();
  await expect(page.locator('.os-window[data-app="runsim"]')).toContainText('In development');
  expect(failed).toEqual([]);
});

test('only same-origin messages open apps and fixed-ratio canvas fits mobile', async ({ page }) => {
  await gotoOS(page);
  await page.evaluate(() => window.dispatchEvent(new MessageEvent('message', { origin: 'https://example.com', data: { type: 'open', app: 'contact' } })));
  await expect(page.locator('.os-window[data-app="contact"]')).toHaveCount(0);
  await page.evaluate(() => window.dispatchEvent(new MessageEvent('message', { origin: location.origin, data: { type: 'open', app: 'contact' } })));
  await expect(page.locator('.os-window[data-app="contact"]')).toBeVisible();
  await page.setViewportSize({ width: 375, height: 812 });
  const ratio = await page.locator('.os-viewport').evaluate((element) => element.getBoundingClientRect().width / element.getBoundingClientRect().height);
  expect(ratio).toBeCloseTo(1.25, 2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
