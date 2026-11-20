import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.MYNOTE_PLAYWRIGHT || 'playwright');
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1024 }, locale: 'vi-VN', reducedMotion: 'reduce' });
  page.on('pageerror', e => console.log('ERROR: '+e.message));
  await page.goto('http://127.0.0.1:5173/', { waitUntil:'networkidle', timeout:120000 });
  await page.getByRole('heading', { name: /Website cá nhân/ }).waitFor();
  await page.getByRole('button', { name: 'Hoàn thiện giao diện trang chủ', exact:true }).waitFor();
  await page.evaluate(() => document.fonts.ready); await page.screenshot({path:'outputs/focus-desktop.png'});
  await page.setViewportSize({ width: 390, height:844 });
  await page.screenshot({path:'outputs/focus-mobile.png'});
  console.log('Captured desktop and mobile.');
} finally { await browser.close(); }
