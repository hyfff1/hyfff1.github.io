import { test, expect } from '@playwright/test';

test('home hero has a download résumé button that follows the language', async ({ page }) => {
  await page.goto('/');
  const hero = page.locator('.hero-resume');
  await expect(hero).toBeVisible();
  await expect(hero).toHaveAttribute('href', '/resume/LAM_Wan_Fung_Resume_EN.pdf');
  await expect(hero).toHaveAttribute('download', '');
});

test('Chinese home shows 下载简历 pointing at the CN résumé', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('lamwanfung-lang', 'zh'));
  await page.goto('/');
  const hero = page.locator('.hero-resume');
  await expect(hero).toContainText('下载简历');
  await expect(hero).toHaveAttribute('href', '/resume/LAM_Wan_Fung_Resume_CN.pdf');
});

test('side panel offers both résumé downloads and the files exist', async ({ page, request }) => {
  await page.goto('/');
  const links = page.locator('.side-resume a');
  await expect(links).toHaveCount(2);
  for (const href of await links.evaluateAll((els) => els.map((el) => el.getAttribute('href')))) {
    const response = await request.get(href);
    expect(response.ok()).toBe(true);
    expect(response.headers()['content-type']).toContain('pdf');
  }
});
