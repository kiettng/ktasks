import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.MYNOTE_PLAYWRIGHT || 'playwright');
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const page = await browser.newPage({ viewport: { width: 1024, height: 495 }, reducedMotion: 'reduce' });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
try {
  await page.goto('http://127.0.0.1:5173/', { waitUntil: 'networkidle' });
  await page.getByRole('navigation', { name: 'Dự án', exact: true }).getByRole('button', { name: /Website cá nhân/ }).click();
  await page.getByRole('tab', { name: 'Bảng', exact: true }).click();
  await page.getByRole('row').filter({ hasText: 'Hoàn thiện giao diện trang chủ' }).waitFor();
  await page.screenshot({ path: 'outputs/base-table-1024.png' });
  const results = [];
  for (const width of [375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const layout = await page.evaluate(() => ({ viewport: innerWidth, content: document.documentElement.scrollWidth, table: document.querySelector('.table-scroll').clientHeight }));
    assert(layout.content <= layout.viewport, `Page overflow at ${width}`);
    assert(layout.table > 150, `Table too short at ${width}`);
    results.push({ width, ...layout });
    await page.screenshot({ path: `outputs/base-${width}.png` });
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.getByRole('tab', { name: 'Tổng quan', exact: true }).click();
  assert.equal(await page.getByRole('heading', { name: 'Tiến độ dự án', exact: false }).count(), 1);
  assert.equal(await page.locator('.stat-total .stat-value').innerText(), '06');
  await page.getByRole('tab', { name: 'Bảng', exact: true }).click();
  await page.getByRole('button', { name: 'Tên công việc', exact: true }).click();
  assert.equal(await page.getByRole('columnheader', { name: 'Tên công việc', exact: true }).getAttribute('aria-sort'), 'ascending');
  await page.setViewportSize({ width: 375, height: 812 });
  await page.getByRole('button', { name: 'Mở điều hướng', exact: true }).click();
  await page.getByLabel('Tìm dự án', { exact: true }).fill('không có');
  await page.getByText('Không tìm thấy dự án.', { exact: true }).waitFor();
  await page.getByLabel('Tìm dự án', { exact: true }).fill('website');
  assert.equal(await page.getByRole('navigation', { name: 'Dự án', exact: true }).getByRole('button').count(), 2);
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ results, projectOverview: 'passed', columnSorting: 'passed', projectSearch: 'passed', errors }));
} finally { await browser.close(); }
