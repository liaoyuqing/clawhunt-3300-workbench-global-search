#!/usr/bin/env node
// 用 Playwright（chromium）对已启动的预览服务截取下拉面板与结果页。
// 用法：先 `npm run build` 再 `npm run preview`，另开终端 `npm run shots`。
import { mkdirSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { chromium } from 'playwright-core';

const BASE = process.env.SCREENSHOT_BASE_URL ?? 'http://127.0.0.1:4173';
const OUT_DIR = resolve('docs/screenshots');

const CANDIDATES = [
  process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
  process.env.LOCALAPPDATA &&
    `${process.env.LOCALAPPDATA}\\ms-playwright\\chromium-1259\\chrome-win64\\chrome.exe`,
  process.env.LOCALAPPDATA &&
    `${process.env.LOCALAPPDATA}\\ms-playwright\\chromium-1255\\chrome-win64\\chrome.exe`,
].filter(Boolean);

const executablePath = CANDIDATES.find((candidate) => existsSync(candidate));

if (!existsSync(OUT_DIR)) mkdirSync(OUT_DIR, { recursive: true });

const browser = await chromium.launch(executablePath ? { executablePath } : {});
const context = await browser.newContext({ viewport: { width: 1280, height: 820 }, deviceScaleFactor: 1 });
const page = await context.newPage();

async function shot(name) {
  await page.screenshot({ path: resolve(OUT_DIR, name), fullPage: false });
  console.log(`saved docs/screenshots/${name}`);
}

// 1. 顶栏搜索下拉（分组结果 + 高亮）
await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
await page.getByTestId('global-search-input').click();
await page.getByTestId('global-search-input').fill('云启');
await page.getByTestId('search-group-company').waitFor({ timeout: 10000 });
await page.waitForTimeout(300);
await shot('dropdown-groups.png');

// 2. 最近搜索面板：先各提交一次搜索，让最近记录落库
for (const keyword of ['合同', '云启']) {
  await page.getByTestId('global-search-input').fill(keyword);
  await page.getByTestId('global-search-input').press('Enter');
  await page.waitForURL('**/search?q=*', { timeout: 10000 });
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
}
await page.getByTestId('global-search-input').click();
await page.getByTestId('search-recents').waitFor({ timeout: 10000 });
await page.waitForTimeout(200);
await shot('dropdown-recents.png');

// 3. 搜索结果页
await page.goto(`${BASE}/search?q=%E5%90%88%E5%90%8C`, { waitUntil: 'networkidle' });
await page.getByTestId('results-list').waitFor({ timeout: 10000 });
await page.waitForTimeout(300);
await shot('results-page.png');

// 4. 空结果
await page.goto(`${BASE}/search?q=%E4%B8%8D%E5%AD%98%E5%9C%A8%E7%9A%84%E5%85%B3%E9%94%AE%E8%AF%8D`, { waitUntil: 'networkidle' });
await page.getByTestId('results-empty').waitFor({ timeout: 10000 });
await shot('results-empty.png');

// 5. 请求失败：新开上下文，拦断 mock 脚本与搜索接口（模拟后端不可用）
const errorContext = await browser.newContext({ viewport: { width: 1280, height: 820 } });
await errorContext.route('**/mockServiceWorker.js', (route) => route.abort());
await errorContext.route('**/api/search*', (route) => route.abort());
const errorPage = await errorContext.newPage();
await errorPage.goto(`${BASE}/search?q=%E5%90%88%E5%90%8C`, { waitUntil: 'domcontentloaded' });
await errorPage.getByTestId('results-error').waitFor({ timeout: 15000 });
await errorPage.screenshot({ path: resolve(OUT_DIR, 'results-error.png') });
console.log('saved docs/screenshots/results-error.png');
await errorContext.close();

await context.close();
await browser.close();
console.log('DONE');
