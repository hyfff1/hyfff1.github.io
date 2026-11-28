import { test, expect } from '@playwright/test';

async function expectStaticWithout3D(page) {
  const requests = [];
  page.on('request', (request) => requests.push(request.url()));
  await page.goto('/');
  await expect(page.locator('.hero-static')).toBeVisible();
  await expect(page.locator('.hero-caption-item')).toHaveCount(4);
  await expect(page.locator('.hero-static-art')).toHaveCSS('background-image', /hero-poster\.webp/);
  await expect(page.locator('.hero-final')).toHaveClass(/active/);
  await expect(page.locator('.hero-final a')).toHaveAttribute('href', '/desk/');
  expect(requests.some((url) => /three|HeroScene/.test(url))).toBe(false);
}

test('375px static hero uses the four-panel poster without downloading 3D', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await expectStaticWithout3D(page);
});

test('reduced motion uses the static poster without downloading 3D', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expectStaticWithout3D(page);
});

test('missing WebGL2 keeps all static content and social metadata', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function getContext(type, ...args) {
      return type === 'webgl2' ? null : original.call(this, type, ...args);
    };
  });
  await expectStaticWithout3D(page);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', 'https://hyfff1.github.io/img/og.png');
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /LAM Wan Fung/);
});

test('a renderer initialization failure switches to complete static content', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    let probed = false;
    HTMLCanvasElement.prototype.getContext = function getContext(type, ...args) {
      if (type === 'webgl2' && !probed) { probed = true; return original.call(this, type, ...args); }
      if (type === 'webgl2') return null;
      return original.call(this, type, ...args);
    };
  });
  await page.goto('/');
  await expect(page.locator('.hero-static')).toBeVisible();
  await expect(page.locator('.hero-caption-item')).toHaveCount(4);
  await expect(page.locator('.hero-final')).toHaveClass(/active/);
});

test('an unconfigured live report does not emit a speculative request', async ({ page }) => {
  const requests = [];
  page.on('request', (request) => requests.push(request.url()));
  await page.goto('/?capture=1');
  await expect(page.locator('[data-factor-note]')).toHaveText('Sample data');
  expect(requests.some((url) => url.includes('/quant-factor-weekly/summary.json'))).toBe(false);
  expect(requests.some((url) => url.endsWith('/data/factor-source.json'))).toBe(true);
  expect(requests.some((url) => url.endsWith('/data/factor-sample.json'))).toBe(true);
});
