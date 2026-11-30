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
  await expect(page.locator('.os-window[data-app="report"] iframe')).toHaveAttribute('src', '/report/index.html');
  await expect(page.frameLocator('.os-window[data-app="report"] iframe').locator('h1')).toContainText('美股因子周报');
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

test('O5 windows follow the title bar, stay inside the desktop and the clicked one rises to the top', async ({ page }) => {
  await gotoOS(page);
  await page.getByRole('button', { name: 'About me', exact: true }).dblclick();
  await page.getByRole('button', { name: 'Projects', exact: true }).dblclick();
  const win = page.locator('.os-window[data-app="about"]');
  await expect(win).toBeVisible();
  await page.waitForTimeout(400); // 等開窗縮放動畫結束，標題欄位置才穩定
  const geometry = () => page.evaluate(() => { const w = window.__OS_STORE__.get('about'); return { x: w.x, y: w.y, width: w.width, height: w.height, z: w.z }; });
  const before = await geometry();
  const scale = await page.locator('.os-viewport').evaluate((el) => el.clientWidth / 1280);
  const bar = await win.locator('.os-titlebar').boundingBox();
  const start = { x: bar.x + 60, y: bar.y + bar.height / 2 };
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x + 100, start.y + 80, { steps: 5 });
  await page.mouse.up();
  const moved = await geometry();
  expect(moved.x - before.x).toBeCloseTo(100 / scale, 0);
  expect(moved.y - before.y).toBeCloseTo(80 / scale, 0);
  expect(await page.evaluate(() => window.__OS_STORE__.focused)).toBe('about'); // 點擊窗口 → 最上層
  const projectsZ = await page.evaluate(() => window.__OS_STORE__.get('projects').z);
  expect(moved.z).toBeGreaterThan(projectsZ);
  const bar2 = await win.locator('.os-titlebar').boundingBox();
  await page.mouse.move(bar2.x + 60, bar2.y + bar2.height / 2);
  await page.mouse.down();
  await page.mouse.move(-5000, -5000, { steps: 4 });
  await page.mouse.up();
  const topLeft = await geometry();
  expect(topLeft.x).toBe(0);
  expect(topLeft.y).toBe(0);
  const bar3 = await win.locator('.os-titlebar').boundingBox();
  await page.mouse.move(bar3.x + 60, bar3.y + bar3.height / 2);
  await page.mouse.down();
  await page.mouse.move(9000, 9000, { steps: 4 });
  await page.mouse.up();
  const bottomRight = await geometry();
  expect(bottomRight.x).toBe(1280 - bottomRight.width);
  expect(bottomRight.y).toBe(960 - bottomRight.height);
});

test('O6 taskbar clock shows Hong Kong time, updates each minute and rolls over midnight', async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('lwf-os-booted', '1'));
  await page.clock.install({ time: new Date('2026-11-29T15:58:30Z') }); // 香港 23:58:30
  await page.goto('/os/');
  await page.waitForFunction(() => window.__OS_READY__ === true);
  const clock = page.locator('.os-clock');
  await expect(clock).toHaveText('23:58');
  await page.clock.runFor(60_000);
  await expect(clock).toHaveText('23:59');
  await page.clock.runFor(60_000); // 跨日
  await expect(clock).toHaveText('00:00');
  await page.clock.runFor(3 * 3_600_000);
  await expect(clock).toHaveText('03:00');
  await page.locator('.os-language').click(); // 切換語言後時鐘仍然正確
  await expect(clock).toHaveText('03:00');
});
