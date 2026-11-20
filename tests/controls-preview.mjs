import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createWorkspace, STORAGE_KEY } from '../lib/model.ts';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.MYNOTE_PLAYWRIGHT || 'playwright');
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 960 }, locale: 'vi-VN', timezoneId: 'Asia/Bangkok', reducedMotion: 'reduce' });
const page = await context.newPage();
page.setDefaultTimeout(15000);
const errors = [];
page.on('pageerror', error => errors.push(error.message));
const data = createWorkspace();
data.demo = false;
data.tasks[0].title = 'Hoàn thiện giao diện quản lý công việc và kiểm thử trên Windows';
data.tasks[0].description = 'Tinh chỉnh thanh công cụ, bộ lọc và panel chi tiết để thao tác nhanh hơn. Kiểm tra lại các trạng thái mở, thu gọn và đóng trước khi phát hành.';
data.tasks[0].subtasks = [
  { id: 'preview-toolbar', title: 'Tinh chỉnh toolbar và các bộ lọc', done: true },
  { id: 'preview-details', title: 'Kiểm tra mở rộng và thu gọn chi tiết', done: false },
  { id: 'preview-release', title: 'Duyệt preview trước khi tạo bộ cài mới', done: false },
];
await context.addInitScript(({ key, json }) => { if (!localStorage.getItem(key)) localStorage.setItem(key, json); }, { key: STORAGE_KEY, json: JSON.stringify(data) });
mkdirSync('outputs', { recursive: true });
const details = () => page.getByRole('complementary', { name: 'Chi tiết công việc', exact: true });
const row = () => page.getByRole('button', { name: new RegExp('^Hoàn thiện giao diện quản lý') });
const bounds = async locator => (await locator.boundingBox()).width;
async function capture(name) { await page.evaluate(() => document.fonts.ready); await page.screenshot({ path: `outputs/clickup-${name}.png` }); }
async function noViewportOverflow(width) { assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `No page overflow at ${width}px`); }

try {
  await page.goto(process.env.MYNOTE_URL || 'http://127.0.0.1:1420/', { waitUntil: 'networkidle' });
  await details().getByLabel('Tên công việc', { exact: true }).waitFor();
  await details().getByRole('button', { name: 'Đóng chi tiết', exact: true }).click();
  assert.equal(await details().count(), 0);
  await capture('closed');
  await row().click();
  const normal = await bounds(details());
  await details().getByRole('button', { name: 'Mở rộng chi tiết', exact: true }).click();
  const expanded = await bounds(details());
  assert(expanded > normal + 200, 'Expanded panel should provide substantially more reading space.');
  assert(await details().getByLabel('Tên công việc', { exact: true }).evaluate(el => el.scrollHeight <= el.clientHeight + 2), 'Long title should not be clipped.');
  await capture('expanded');
  await details().getByRole('button', { name: 'Thu gọn chi tiết', exact: true }).click();
  assert.equal(await bounds(details()), normal);
  await capture('panel');
  console.log('PASS: Close, open, expand and collapse panel; long title resizes without clipping.');

  const notes = details().getByLabel('Ghi chú công việc', { exact: true });
  const latest = data.tasks[0].description + ' Nội dung kiểm tra tự lưu.';
  await notes.fill(latest);
  await details().getByRole('button', { name: 'Đóng chi tiết', exact: true }).click();
  await page.waitForFunction(({ key, value }) => JSON.parse(localStorage.getItem(key)).tasks[0].description === value, { key: STORAGE_KEY, value: latest });
  assert(await row().evaluate(el => el === document.activeElement), 'Closing panel returns focus to the task that opened it.');
  await row().click();
  assert.equal(await details().getByLabel('Ghi chú công việc', { exact: true }).inputValue(), latest);
  console.log('PASS: Closing commits focused notes and returns keyboard focus to the task.');

  await details().getByRole('button', { name: 'Đóng chi tiết', exact: true }).click();
  await page.getByRole('button',{name:'Thiết lập sắp xếp',exact:true}).click();
  await page.getByRole('combobox',{name:'Sắp xếp theo',exact:true}).click();await page.getByRole('option',{name:'Ưu tiên',exact:true}).click();
  await page.getByRole('button',{name:'Đóng sắp xếp',exact:true}).click();
  await page.getByRole('combobox',{name:'Lọc trạng thái',exact:true}).click();await page.getByRole('option',{name:'Đang làm',exact:true}).click();
  assert.equal(await page.locator('.hierarchy-task-row').count(), 2);
  await page.getByRole('button', { name: 'Đặt lại', exact: true }).click();
  assert.equal(await page.locator('.hierarchy-task-row').count(), 6);
  console.log('PASS: Filter chips and sort remain functional.');

  for (const width of [1024, 768, 375]) {
    await page.setViewportSize({ width, height: 900 });
    await noViewportOverflow(width);
    await row().click();
    if (width >= 900) {
      await details().getByRole('button', { name: 'Mở rộng chi tiết', exact: true }).click();
      await noViewportOverflow(width);
      await details().getByRole('button', { name: 'Đóng chi tiết', exact: true }).click();
    } else {
      const dialog = page.getByRole('dialog');
      await dialog.waitFor();
      assert(await dialog.getByLabel('Tên công việc', { exact: true }).isVisible());
      if (width === 375) await capture('mobile-detail');
      await dialog.getByRole('button', { name: 'Đóng', exact: true }).click();
    }
    if (width === 375) await capture('mobile');
  }
  console.log('PASS: Responsive layout and mobile detail dialog at 375/768/1024px.');
  assert.deepEqual(errors, []);
  writeFileSync('outputs/clickup-preview-results.json', JSON.stringify({ passed: 4, errors, normalWidth: normal, expandedWidth: expanded, url: page.url() }, null, 2));
  console.log('4 groups passed; zero JavaScript errors.');
} catch (error) {
  await capture('failure').catch(() => {});
  throw error;
} finally { await browser.close(); }
