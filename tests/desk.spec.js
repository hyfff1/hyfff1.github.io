import { test, expect } from '@playwright/test';

// 等相機與注視點都真正到達當前狀態的機位並靜止。只看「位置靜止」不夠：緩動起點、幀率很低（軟體 GL）時相機
// 會暫時不動，導致在半路就開始點擊（投影座標已過期）；注視點（OrbitControls.target）要收斂到位：低幀率時阻尼收斂很慢，台燈的命中區域又小，幾像素的漂移就會點偏。
async function waitCamera(page) {
  await page.waitForFunction(async () => {
    const s = window.__DESK_SCENE__;
    const marker = s.model.root.getObjectByName({ IDLE: 'cam_idle', DESK: 'cam_desk', MONITOR: 'cam_monitor' }[s.state]);
    const position = marker.getWorldPosition(marker.position.clone());
    const lookAt = s.state === 'MONITOR' ? s.model.screenAnchor.position.clone() : s.controls.target.clone().set(0, 0.5, 0);
    const before = s.camera.position.toArray();
    await new Promise((resolve) => setTimeout(resolve, 250));
    return s.camera.position.distanceTo(position) < 0.2
      && s.controls.target.distanceTo(lookAt) < 0.004
      && s.camera.position.toArray().every((v, i) => Math.abs(v - before[i]) < 0.002);
  });
}

// 找到「真的能點中該物體」的屏幕像素：在物體屏幕包圍盒內網格取樣，用場景自己的 pick() 判斷。
// 台燈從 cam_desk 看過去被 monitor 命中盒部分遮擋，直接點節點原點會隨相機的微小漂移時中時不中。
async function deskObjectPoint(page, name) {
  return page.evaluate((n) => {
    const s = window.__DESK_SCENE__;
    const object = s.model.root.getObjectByName(n);
    object.updateWorldMatrix(true, true);
    const toScreen = (v) => { v.project(s.camera); return { x: (v.x * 0.5 + 0.5) * innerWidth, y: (-v.y * 0.5 + 0.5) * innerHeight }; };
    const origin = toScreen(object.getWorldPosition(object.position.clone()));
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    object.traverse((mesh) => {
      if (!mesh.isMesh) return;
      mesh.geometry.computeBoundingBox();
      const { min, max } = mesh.geometry.boundingBox;
      for (const x of [min.x, max.x]) for (const y of [min.y, max.y]) for (const z of [min.z, max.z]) {
        const point = toScreen(object.position.clone().set(x, y, z).applyMatrix4(mesh.matrixWorld));
        minX = Math.min(minX, point.x); maxX = Math.max(maxX, point.x); minY = Math.min(minY, point.y); maxY = Math.max(maxY, point.y);
      }
    });
    const hits = [];
    for (let y = Math.max(0, minY); y <= Math.min(innerHeight - 1, maxY); y += 3) {
      for (let x = Math.max(0, minX); x <= Math.min(innerWidth - 1, maxX); x += 3) {
        if (s.pick({ clientX: x, clientY: y })?.name === n) hits.push({ x, y });
      }
    }
    if (!hits.length) return origin;
    const mean = hits.reduce((sum, h) => ({ x: sum.x + h.x / hits.length, y: sum.y + h.y / hits.length }), { x: 0, y: 0 });
    return hits.reduce((best, h) => (Math.hypot(h.x - mean.x, h.y - mean.y) < Math.hypot(best.x - mean.x, best.y - mean.y) ? h : best));
  }, name);
}

async function clickDeskObject(page, name) {
  const point = await deskObjectPoint(page, name);
  await page.mouse.click(point.x, point.y);
}

async function backToDesk(page) {
  await page.keyboard.press('Escape');
  await expect(page.locator('.desk-scene')).toHaveAttribute('data-state', 'DESK');
  await waitCamera(page);
}

test('desk loads the GLB desk scene, enters monitor by clicking the 3D monitor, and returns with Escape', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/desk/');
  await page.waitForFunction(() => window.__DESK_READY__ === true);
  expect(await page.evaluate(() => window.__DESK_MODEL_SOURCE__)).toBe('glb');
  await expect(page.locator('.desk-scene')).toHaveAttribute('data-state', 'IDLE');
  await page.getByRole('button', { name: 'Click anywhere to begin' }).click();
  await expect(page.locator('.desk-scene')).toHaveAttribute('data-state', 'DESK');
  await waitCamera(page);
  expect(await page.locator('.desk-tools').count()).toBe(0);
  const point = await deskObjectPoint(page, 'monitor');
  await page.mouse.move(point.x, point.y);
  await expect(page.locator('.desk-hover')).toBeVisible();
  await expect(page.locator('.desk-hover')).toContainText('Projects');
  await page.mouse.click(point.x, point.y);
  await expect(page.locator('.desk-scene')).toHaveAttribute('data-state', 'MONITOR');
  await expect(page.locator('.desk-monitor-frame')).toBeVisible();
  expect(await page.evaluate(() => window.__DESK_SCENE__.scene.getObjectByName('monitor_screen_cutout').renderOrder)).toBeLessThan(-100);
  await page.keyboard.press('Escape');
  await expect(page.locator('.desk-scene')).toHaveAttribute('data-state', 'DESK');
  expect(errors).toEqual([]);
});

test('3D objects drive coin, notebook and mug; footer keeps classic and language only', async ({ page }) => {
  test.setTimeout(90000); // 三次點擊＋三次相機移動；軟件 GL 下渲染較慢
  await page.goto('/desk/');
  await page.waitForFunction(() => window.__DESK_READY__ === true);
  await page.getByRole('button', { name: 'Click anywhere to begin' }).click();
  await expect(page.locator('.desk-scene')).toHaveAttribute('data-state', 'DESK');
  await waitCamera(page);
  await clickDeskObject(page, 'hit_coin');
  await page.waitForFunction(() => window.__DESK_COIN_FLIPPED__ === true);
  await expect(page.frameLocator('.desk-monitor-frame').locator('.os-window[data-app="runsim"]')).toBeVisible();
  await backToDesk(page);
  await clickDeskObject(page, 'hit_notebook');
  await page.waitForFunction(() => window.__DESK_LAST_MESSAGE__?.app === 'education');
  await expect(page.frameLocator('.desk-monitor-frame').locator('.os-window[data-app="education"]')).toBeVisible();
  await backToDesk(page);
  await clickDeskObject(page, 'hit_mug');
  await page.waitForFunction(() => window.__DESK_LAST_MESSAGE__?.app === 'contact');
  expect(await page.locator('.desk-sound').count()).toBe(0);
  await expect(page.getByRole('link', { name: 'Classic view' })).toHaveAttribute('href', '/#about');
  await expect(page.locator('.desk-language button[data-lang="zh"]')).toBeVisible();
  await expect(page.locator('.desk-language button[data-lang="en"]')).toBeVisible();
});

test('a failed 3D load exposes a direct Classic view link', async ({ page }) => {
  await page.route('**/src/desk/DeskScene.js*', (route) => route.abort());
  await page.goto('/desk/');
  await expect(page.locator('.desk-loading')).toHaveClass(/desk-error/);
  await expect(page.locator('.desk-loading a')).toBeVisible();
  await expect(page.locator('.desk-loading a')).toHaveAttribute('href', '/#about');
});

test('idle desk gently floats without leaving the idle state', async ({ page }) => {
  await page.goto('/desk/');
  await page.waitForFunction(() => window.__DESK_READY__ === true);
  await page.evaluate(() => { window.__IDLE_START_Y__ = window.__DESK_SCENE__.model.root.position.y; });
  await page.waitForFunction(() => Math.abs(window.__DESK_SCENE__.model.root.position.y - window.__IDLE_START_Y__) > 0.001);
  await expect(page.locator('.desk-scene')).toHaveAttribute('data-state', 'IDLE');
});

for (const mode of ['mobile', 'reduced-motion', 'no-webgl']) {
  test(`${mode} redirects before downloading desk 3D`, async ({ page }) => {
    const requests = [];
    page.on('request', (request) => requests.push(request.url()));
    if (mode === 'mobile') await page.setViewportSize({ width: 375, height: 812 });
    if (mode === 'reduced-motion') await page.emulateMedia({ reducedMotion: 'reduce' });
    if (mode === 'no-webgl') await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function getContext(type, ...args) {
        return type === 'webgl2' ? null : original.call(this, type, ...args);
      };
    });
    await page.goto('/desk/');
    await page.waitForURL(/\/#about$/);
    expect(requests.some((url) => /DeskScene|desk\.glb/.test(url))).toBe(false);
  });
}

test('D1 loading screen shows a percentage and progress line, stays at least 800ms, then fades out', async ({ page }) => {
  await page.goto('/desk/');
  await expect(page.locator('.desk-percent')).toHaveText(/^\d+%$/);
  await expect(page.locator('.desk-loader')).toHaveAttribute('role', 'progressbar');
  await page.waitForFunction(() => window.__DESK_READY__ === true);
  expect(await page.evaluate(() => window.__DESK_PROGRESS__)).toBe(100);
  await expect(page.locator('.desk-percent')).toHaveText('100%');
  expect(await page.locator('.desk-loader').getAttribute('aria-valuenow')).toBe('100');
  expect(await page.evaluate(() => performance.now())).toBeGreaterThanOrEqual(800);
  await expect(page.locator('.desk-loading')).toBeHidden();
});

test('D2 leaving the monitor area for 1 second returns to DESK; coming back in time cancels it', async ({ page }) => {
  await page.goto('/desk/');
  await page.waitForFunction(() => window.__DESK_READY__ === true);
  await page.getByRole('button', { name: 'Click anywhere to begin' }).click();
  await expect(page.locator('.desk-scene')).toHaveAttribute('data-state', 'DESK');
  await waitCamera(page);
  const point = await deskObjectPoint(page, 'monitor');
  await page.mouse.click(point.x, point.y);
  await expect(page.locator('.desk-scene')).toHaveAttribute('data-state', 'MONITOR');
  await waitCamera(page);
  const frame = await page.locator('.desk-monitor-frame').boundingBox();
  const inside = { x: frame.x + frame.width / 2, y: frame.y + frame.height / 2 };
  await page.mouse.move(inside.x, inside.y);
  await page.mouse.move(4, 4);
  await page.waitForTimeout(500);
  await page.mouse.move(inside.x, inside.y); // 1 秒內回到屏幕：取消
  await page.waitForTimeout(1300);
  await expect(page.locator('.desk-scene')).toHaveAttribute('data-state', 'MONITOR');
  await page.mouse.move(4, 4);
  await page.waitForTimeout(700);
  await expect(page.locator('.desk-scene')).toHaveAttribute('data-state', 'MONITOR'); // 未滿 1 秒
  await expect(page.locator('.desk-scene')).toHaveAttribute('data-state', 'DESK', { timeout: 2500 });
});

test('D9 hovering the mug doubles and thickens the steam; moving away restores it', async ({ page }) => {
  await page.goto('/desk/');
  await page.waitForFunction(() => window.__DESK_READY__ === true);
  await page.getByRole('button', { name: 'Click anywhere to begin' }).click();
  await expect(page.locator('.desk-scene')).toHaveAttribute('data-state', 'DESK');
  await waitCamera(page);
  const steam = () => page.evaluate(() => ({ factor: window.__DESK_SCENE__.steamFactor, opacity: window.__DESK_SCENE__.steam.material.opacity }));
  const rest = await steam();
  expect(rest.factor).toBeCloseTo(1, 1);
  const mug = await deskObjectPoint(page, 'hit_mug');
  await page.mouse.move(mug.x, mug.y);
  await expect.poll(async () => (await steam()).factor, { timeout: 15000 }).toBeGreaterThan(1.9);
  expect((await steam()).opacity).toBeGreaterThan(rest.opacity + 0.2);
  await page.mouse.move(8, 8);
  await expect.poll(async () => (await steam()).factor, { timeout: 15000 }).toBeLessThan(1.1);
});

test('G4 spotlight follows the pointer on the desk page', async ({ page }) => {
  await page.goto('/desk/');
  await page.waitForFunction(() => window.__DESK_READY__ === true);
  await page.mouse.move(400, 300);
  await expect(page.locator('.desk-spotlight')).toHaveAttribute('data-active', 'true');
  expect(await page.locator('.desk-spotlight').evaluate((el) => el.style.getPropertyValue('--x'))).toBe('400px');
});

test('the monitor screen is really operable with the mouse in MONITOR state', async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('lwf-os-booted', '1'));
  await page.goto('/desk/');
  await page.waitForFunction(() => window.__DESK_READY__ === true);
  await page.getByRole('button', { name: 'Click anywhere to begin' }).click();
  await expect(page.locator('.desk-scene')).toHaveAttribute('data-state', 'DESK');
  await waitCamera(page);
  const point = await deskObjectPoint(page, 'monitor');
  await page.mouse.click(point.x, point.y);
  await expect(page.locator('.desk-scene')).toHaveAttribute('data-state', 'MONITOR');
  await waitCamera(page);
  const icon = await page.frameLocator('.desk-monitor-frame').getByRole('button', { name: 'About me', exact: true }).boundingBox();
  await page.mouse.dblclick(icon.x + icon.width / 2, icon.y + icon.height / 2);
  await expect(page.frameLocator('.desk-monitor-frame').locator('.os-window[data-app="about"]')).toBeVisible();
  // 回歸：疊加層（噪點 mix-blend-mode）曾令打開應用後整個屏幕變黑
  const noise = await page.locator('.desk-noise').evaluate((el) => {
    const c = getComputedStyle(el);
    return { display: c.display, blend: c.mixBlendMode };
  });
  expect(noise.display === 'none' || noise.blend === 'normal').toBe(true);
});
