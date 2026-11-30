// 由真實週報頁生成項目縮略圖（M8）。用法：node scripts/capture-report-thumb.mjs
// 輸出 artifacts/factor-report-thumb.png（已被 gitignore），再轉成 public/img/factor-report-thumb.webp：
//   python -c "from PIL import Image; Image.open('artifacts/factor-report-thumb.png').convert('RGB').save('public/img/factor-report-thumb.webp', quality=86, method=6)"
// 本機沒有瀏覽器時可設環境變量 CHROME_PATH 指向已安裝的 Chrome。不編造任何內容：畫面就是 public/report/index.html。
import { chromium } from '@playwright/test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { mkdirSync } from 'node:fs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 800, height: 420 }, deviceScaleFactor: 2 });
await page.goto(pathToFileURL(path.join(root, 'public/report/index.html')).href);
await page.waitForTimeout(500);
mkdirSync(path.join(root, 'artifacts'), { recursive: true });
await page.screenshot({ path: path.join(root, 'artifacts/factor-report-thumb.png'), clip: { x: 0, y: 0, width: 800, height: 420 } });
await browser.close();
console.log('saved artifacts/factor-report-thumb.png');
