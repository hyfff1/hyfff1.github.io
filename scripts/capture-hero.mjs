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
  await page.screenshot({ path: 'artifacts/home-1440.png', animations: 'disabled' });
  for (const [name, progress] of [['network', 0.34], ['bars', 0.56], ['surface', 0.84]]) {
    await page.evaluate((value) => window.__seek(value), progress);
    await page.screenshot({ path: `artifacts/hero-${name}.png`, animations: 'disabled' });
  }
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto('http://127.0.0.1:4173/?capture=1');
  await page.waitForFunction(() => window.__HERO_READY__ === true);
  await page.screenshot({ path: 'artifacts/home-768.png', animations: 'disabled' });
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('http://127.0.0.1:4173/');
  await page.locator('.hero-static').waitFor({ state: 'visible' });
  await page.screenshot({ path: 'artifacts/home-375.png', animations: 'disabled' });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('http://127.0.0.1:4173/desk/');
  await page.waitForFunction(() => window.__DESK_READY__ === true);
  await page.getByRole('button', { name: 'Click anywhere to begin' }).click();
  await page.waitForFunction(() => document.querySelector('.desk-scene')?.dataset.state === 'DESK');
  await page.waitForTimeout(1400);
  await page.screenshot({ path: 'artifacts/desk-1440.png', animations: 'disabled' });
  const monitorPoint = await page.evaluate(() => {
    const s = window.__DESK_SCENE__;
    const object = s.model.root.getObjectByName('monitor');
    const v = object.getWorldPosition(new (object.position.constructor)());
    v.project(s.camera);
    return { x: (v.x * 0.5 + 0.5) * innerWidth, y: (-v.y * 0.5 + 0.5) * innerHeight };
  });
  await page.mouse.click(monitorPoint.x, monitorPoint.y);
  await page.waitForFunction(() => document.querySelector('.desk-scene')?.dataset.state === 'MONITOR');
  await page.waitForTimeout(1700);
  await page.screenshot({ path: 'artifacts/desk-monitor.png', animations: 'disabled' });
  await page.goto('http://127.0.0.1:4173/os/');
  await page.waitForFunction(() => window.__OS_READY__ === true && document.querySelector('.os-boot')?.hidden);
  await page.screenshot({ path: 'artifacts/os-1440.png', animations: 'disabled' });
} finally {
  await browser?.close();
  server.kill('SIGTERM');
}
