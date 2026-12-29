import { test, expect } from '@playwright/test';

for (const [name, path, ready] of [
  ['home', '/', 'window.__SCENE__?.ready === true'],
  ['case', '/work/factor-research/', 'document.readyState === "complete"'],
  ['desk', '/desk/', 'window.__DESK_READY__ === true'],
  ['os', '/os/', 'window.__OS_READY__ === true'],
]) {
  test(`${name} has no console errors, page errors, or HTTP error responses`, async ({ page }) => {
    const consoleErrors = [], pageErrors = [], failedResponses = [];
    page.on('console', (message) => { if (message.type() === 'error') consoleErrors.push(message.text()); });
    page.on('pageerror', (error) => pageErrors.push(error.message));
    page.on('response', (response) => { if (response.status() >= 400) failedResponses.push(`${response.status()} ${response.url()}`); });
    await page.goto(path);
    await page.waitForFunction(ready);
    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
    expect(failedResponses).toEqual([]);
  });
}
