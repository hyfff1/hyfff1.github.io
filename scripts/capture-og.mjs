// Takes the share picture (public/img/og.png) from the live first screen, so the two always match.
// Usage: npm run dev, then in another terminal: node scripts/capture-og.mjs
import { chromium } from '@playwright/test';

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.goto(`${process.env.SITE || 'http://127.0.0.1:4173'}/?quality`);
await page.waitForFunction(() => window.__SCENE__?.born > 2.4, null, { timeout: 60000 });
await page.addStyleTag({ content: '.bar,.actions,.fields{display:none!important}.hero{padding-top:24px!important}.hero h1{font-size:76px!important}.hero-lead{font-size:22px!important}' });
await page.waitForTimeout(400);
await page.screenshot({ path: 'public/img/og.png' });
await browser.close();
console.log('Saved public/img/og.png');
