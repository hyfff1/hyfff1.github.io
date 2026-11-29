import { test, expect } from '@playwright/test';

test('all hero chapters, network playback, sample label, and finale are reachable', async ({ page }) => {
  await page.goto('/?capture=1');
  await page.waitForFunction(() => window.__HERO_READY__ === true);
  const mint = await page.evaluate(() => {
    const scene = window.__HERO_SCENE__;
    return scene && {
      worldX: scene.world.position.x,
      rimCount: scene.coinGroup.children.filter((object) => object.geometry?.type === 'TorusGeometry').length,
      physical: scene.coinMaterials.every((material) => material.isMeshPhysicalMaterial),
      opaque: scene.coinMaterials.every((material) => !material.transparent),
      metalness: scene.coinMaterials[0].metalness,
      roughness: scene.coinMaterials[0].roughness,
      barEdges: scene.barEdges?.length ?? 0,
    };
  });
  expect(mint).toMatchObject({ worldX: 1.05, rimCount: 2, physical: true, opaque: true, metalness: 0.96, roughness: 0.24, barEdges: 48 });
  const rotationBefore = await page.evaluate(() => window.__HERO_SCENE__.coinGroup.rotation.x);
  await page.mouse.move(1180, 220);
  await page.evaluate(() => { for (let index = 0; index < 12; index += 1) window.__HERO_SCENE__.render(0); });
  const rotationAfter = await page.evaluate(() => window.__HERO_SCENE__.coinGroup.rotation.x);
  expect(Math.abs(rotationAfter - rotationBefore)).toBeGreaterThan(0.01);
  await expect(page.locator('.hero-scroll')).toBeVisible();
  await page.evaluate(() => window.__seek(0.32));
  await expect(page.locator('.hero-scroll')).toBeHidden();
  await page.evaluate(() => window.__seek(0));
  await expect(page.locator('.hero-scroll')).toBeVisible();
  await page.evaluate(() => window.__seek(0.32));
  await expect(page.locator('[data-caption="1"]')).toHaveClass(/active/);
  await page.getByRole('button', { name: 'Play rumor spread' }).click();
  await page.waitForFunction(() => window.__NETWORK_INFECTED__ > 0);
  await page.evaluate(() => window.__seek(0.16));
  expect(await page.evaluate(() => window.__HERO_SCENE__.coinMaterials.every((material) => material.transparent))).toBe(true);
  await page.evaluate(() => window.__seek(0.56));
  await expect(page.locator('[data-caption="2"]')).toHaveClass(/active/);
  await expect(page.locator('[data-factor-note]')).toContainText(/Sample data|Data updated/);
  expect(await page.evaluate(() => window.__HERO_SCENE__.barEdgeMaterial.opacity)).toBeGreaterThan(0.05);
  const barPoint = await page.evaluate(() => {
    const scene = window.__HERO_SCENE__;
    const mesh = scene.barHitboxes[0];
    const vector = mesh.getWorldPosition(mesh.position.clone()).project(scene.camera);
    const rect = scene.canvas.getBoundingClientRect();
    return { x: rect.left + (vector.x + 1) * rect.width / 2, y: rect.top + (1 - vector.y) * rect.height / 2 };
  });
  await page.mouse.move(barPoint.x, barPoint.y);
  await expect(page.locator('#hero-tooltip')).toBeVisible();
  await page.evaluate(() => window.__seek(0.82));
  await expect(page.locator('[data-caption="3"]')).toHaveClass(/active/);
  await page.evaluate(() => window.__seek(0.96));
  await expect(page.locator('.hero-final')).toHaveClass(/active/);
});
