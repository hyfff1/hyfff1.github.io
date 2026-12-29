import { test, expect } from '@playwright/test';

const sceneReady = (page) => page.waitForFunction(() => window.__SCENE__?.ready === true);
const state = (page) => page.evaluate(() => { const { from, to, k } = window.__SCENE__.state; return { from, to, k }; });
const scrollToAct = async (page, selector) => {
  await page.evaluate((s) => { const e = document.querySelector(s); scrollTo({ top: e.getBoundingClientRect().top + scrollY + innerHeight * 0.3, behavior: 'instant' }); }, selector);
};
// GitHub is not reachable from tests; each test decides what it answers.
const github = (page, answer) => page.route('https://api.github.com/**', (route) => (answer ? route.fulfill({ json: answer }) : route.abort()));

test('the text is in the HTML before any script runs', async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await page.goto('/');
  await expect(page.locator('h1')).toContainText('Beyond Traditional');
  await expect(page.locator('#work .job')).toHaveCount(4);
  await expect(page.locator('.hero .still')).toBeVisible();
  await expect(page.locator('#contact')).toContainText('ab62211669@gmail.com');
});

test('scrolling changes the network, and scrolling back returns it', async ({ page }) => {
  await github(page); await page.goto('/?quality'); await sceneReady(page);
  expect((await state(page)).from).toBe('venn');
  for (const [selector, form] of [['#finance', 'finance'], ['#ai', 'neural'], ['#banking', 'skyline'], ['#ai', 'neural'], ['#finance', 'finance']]) {
    await scrollToAct(page, selector);
    await expect.poll(async () => { const s = await state(page); return s.k === 0 ? s.from : 'moving'; }, { timeout: 15000 }).toBe(form);
  }
});

test('language, CV links and résumé files', async ({ page, request }) => {
  await github(page); await page.goto('/');
  await expect(page.locator('.hero .btn[download]')).toHaveAttribute('href', '/resume/LAM_Wan_Fung_Resume_EN.pdf');
  await page.getByRole('button', { name: '中', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
  await expect(page.locator('.hero .btn[download]')).toHaveAttribute('href', '/resume/LAM_Wan_Fung_Resume_CN.pdf');
  await expect(page.locator('#interests h2')).toContainText('三个领域');
  for (const lang of ['EN', 'CN']) expect((await request.get(`/resume/LAM_Wan_Fung_Resume_${lang}.pdf`)).headers()['content-type']).toContain('pdf');
});

test('a new public repository shows up without any edit to the site', async ({ page }) => {
  const repo = (name, pushed, extra) => ({ name, html_url: `https://github.com/hyfff1/${name}`, description: null, language: 'Python', homepage: null, pushed_at: pushed, fork: false, archived: false, private: false, ...extra });
  await github(page, [repo('quant-factor-weekly', '2027-01-05T00:00:00Z'), repo('brand-new', '2027-02-01T00:00:00Z', { description: 'A <b>new</b> tool.' })]);
  await page.goto('/');
  await page.locator('#github').scrollIntoViewIfNeeded();
  const first = page.locator('[data-repos] li').first();
  await expect(first).toContainText('brand-new');
  await expect(first).toContainText('A <b>new</b> tool.');
  await expect(page.locator('[data-repos] li').nth(1)).toContainText('2027-01-05');
});

test('the saved repository list stays when GitHub cannot be reached', async ({ page }) => {
  await github(page); await page.goto('/');
  await page.locator('#github').scrollIntoViewIfNeeded();
  expect(await page.locator('[data-repos] li').count()).toBeGreaterThan(0);
});

test('reduced motion: still pictures, all text, no 3D download', async ({ page }) => {
  const requests = []; page.on('request', (r) => requests.push(r.url()));
  await github(page); await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto('/');
  await expect(page.locator('.hero .still')).toBeVisible();
  await expect(page.locator('#network')).toBeHidden();
  expect(requests.some((url) => /NetworkScene|three/.test(url))).toBe(false);
});

test('no WebGL2: the page falls back and stays complete', async ({ page }) => {
  await page.addInitScript(() => { const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (type, ...rest) { return /webgl/.test(type) ? null : get.call(this, type, ...rest); }; });
  await github(page); await page.goto('/');
  await expect(page.locator('.hero .still')).toBeVisible();
  await expect(page.locator('#banking h3')).toHaveText('Investment Banking');
});

for (const width of [320, 375, 768]) {
  test(`${width}px: nothing spills sideways, the menu works, targets are large enough`, async ({ page }) => {
    await github(page); await page.setViewportSize({ width, height: 800 });
    for (const path of ['/', '/work/finbert-earnings/', '/work/group-planner/']) {
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), path).toBe(true);
      expect(await page.locator('h1').evaluate((e) => e.getBoundingClientRect().right <= innerWidth), path).toBe(true);
    }
    await page.goto('/');
    await page.getByRole('button', { name: 'Menu' }).click();
    const work = page.locator('.links a[data-nav="work"]');
    expect((await work.boundingBox()).height).toBeGreaterThanOrEqual(44);
    await work.click();
    await expect(page.locator('.links')).not.toHaveClass(/open/);
  });
}

test('keyboard focus shows the same project prompt as hover', async ({ page }) => {
  await github(page); await page.goto('/');
  const link = page.locator('.job a').first();
  await page.keyboard.press('Tab'); await link.focus();
  await expect(link.locator('.job-cta')).toHaveCSS('opacity', '1');
});

test('every internal link leads somewhere', async ({ page, request }) => {
  await github(page); await page.goto('/');
  const hrefs = await page.locator('a[href]').evaluateAll((links) => [...new Set(links.map((a) => a.getAttribute('href')))]);
  for (const href of hrefs) {
    if (href.startsWith('#')) await expect(page.locator(href), href).toHaveCount(1);
    else if (href.startsWith('/')) expect((await request.get(href)).ok(), href).toBe(true);
    else expect(href).toMatch(/^(https:\/\/|mailto:)/);
  }
});
