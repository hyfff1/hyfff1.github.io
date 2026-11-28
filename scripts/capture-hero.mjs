import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', '4173'], { stdio: 'ignore' });
let browser;
try {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try { if ((await fetch('http://127.0.0.1:4173')).ok) break; } catch { /* wait for Vite */ }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  await mkdir('artifacts', { recursive: true });
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  await page.goto('http://127.0.0.1:4173/?capture=1');
  await page.waitForFunction(() => window.__HERO_READY__ === true);
  await page.waitForFunction(() => document.querySelector('[data-factor-note]')?.textContent.length > 0);
  for (const [name, progress] of [['network', 0.34], ['bars', 0.56], ['surface', 0.84]]) {
    await page.evaluate((value) => window.__seek(value), progress);
    await page.screenshot({ path: `artifacts/hero-${name}.png`, animations: 'disabled' });
  }
  await page.goto('http://127.0.0.1:4173/desk/');
  await page.waitForFunction(() => window.__DESK_READY__ === true);
  await page.getByRole('button', { name: 'Click anywhere to begin' }).click();
  await page.waitForFunction(() => document.querySelector('.desk-scene')?.dataset.state === 'DESK');
  await page.waitForTimeout(1400);
  await page.screenshot({ path: 'artifacts/desk-1440.png', animations: 'disabled' });
  await page.locator('[data-desk-action="monitor"]').click();
  await page.waitForTimeout(1700);
  console.log(await page.locator('.desk-monitor-frame').evaluate((element) => ({ rect: element.getBoundingClientRect().toJSON(), display: getComputedStyle(element).display, visibility: getComputedStyle(element).visibility, opacity: getComputedStyle(element).opacity })));
  await page.screenshot({ path: 'artifacts/desk-monitor.png', animations: 'disabled' });
  console.log(await page.evaluate(() => ({ clearAlpha: window.__DESK_SCENE__.renderer.getClearAlpha(), cssDisplay: getComputedStyle(document.querySelector('.desk-css-renderer')).display, iframeOpacity: getComputedStyle(document.querySelector('.desk-monitor-frame')).opacity })));
  await page.locator('.desk-webgl').evaluate((element) => { element.style.display = 'none'; });
  await page.screenshot({ path: 'artifacts/desk-no-webgl.png', animations: 'disabled' });
} finally {
  await browser?.close();
  server.kill('SIGTERM');
}
