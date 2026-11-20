import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createWorkspace, STORAGE_KEY } from '../lib/model.ts';
const { chromium } = createRequire(import.meta.url)(process.env.MYNOTE_PLAYWRIGHT || 'playwright');
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const context = await browser.newContext({ viewport: { width: 1600, height: 1000 }, reducedMotion: 'reduce', locale: 'vi-VN' });
const data = createWorkspace();
data.tasks[0].subtasks = [{ id: 'a', title: 'Thiết kế toolbar', done: false }, { id: 'b', title: 'Kiểm tra sidebar', done: false }];
await context.addInitScript(({key, json}) => { if(!localStorage.getItem(key))localStorage.setItem(key,json); }, {key:STORAGE_KEY,json:JSON.stringify(data)});
const page = await context.newPage(); const errors=[]; page.on('pageerror', e=>errors.push(e.message));
const saved=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),STORAGE_KEY);
async function until(check) { for(let i=0;i<40;i++){if(check(await saved()))return;await page.waitForTimeout(50);}throw Error('Inline subtask was not persisted.'); }
try {
  await page.goto(process.env.MYNOTE_URL || 'http://127.0.0.1:1420/',{waitUntil:'networkidle'});
  await page.getByRole('complementary',{name:'Chi tiết công việc'}).getByRole('button',{name:'Đóng chi tiết',exact:true}).click();
  const parent=page.locator('[data-task-id="sample-0"]');
  const children=page.locator('[data-parent-task="sample-0"]');
  assert.equal(await children.count(),2);
  assert((await children.first().boundingBox()).y > (await parent.boundingBox()).y);
  await page.getByLabel('Hoàn thành công việc con: Thiết kế toolbar',{exact:true}).check();
  await until(d=>d.tasks[0].subtasks[0].done);
  assert.equal((await saved()).tasks[0].status,'doing','Child completion must not change parent status.');
  const title=page.getByLabel('Sửa công việc con: Kiểm tra sidebar',{exact:true});
  await title.fill('Kiểm thử sidebar mới');await title.press('Enter');
  await until(d=>d.tasks[0].subtasks[1].title==='Kiểm thử sidebar mới');
  await parent.getByRole('button',{name:'Thêm công việc con: Hoàn thiện giao diện trang chủ',exact:true}).click();
  const add=page.getByLabel('Tên công việc con mới: Hoàn thiện giao diện trang chủ',{exact:true});
  await add.fill('Duyệt giao diện');await add.press('Enter');
  await until(d=>d.tasks[0].subtasks.length===3);
  assert.equal(await children.count(),3);
  console.log('PASS: Subtasks render beneath parent; inline completion, rename and creation persist.');
  await parent.getByRole('button',{name:'Thu công việc con: Hoàn thiện giao diện trang chủ',exact:true}).click();
  assert.equal(await children.count(),0);
  await page.getByRole('button',{name:'Bung tất cả công việc con',exact:true}).click();assert.equal(await children.count(),3);
  await page.getByLabel('Ẩn hoàn thành',{exact:true}).check();assert.equal(await children.count(),2);
  await page.getByLabel('Ẩn hoàn thành',{exact:true}).uncheck();
  assert.equal(await page.getByRole('tab',{name:'Bảng',exact:true}).count(),0);assert.equal(await children.count(),3);
  await page.reload({waitUntil:'networkidle'});
  assert.equal(await children.count(),3);
  assert.equal((await saved()).tasks[0].subtasks[1].title,'Kiểm thử sidebar mới');
  console.log('PASS: Expand/collapse, completion filter, List mode and reload preserve hierarchy.');
  const panel=page.getByRole('complementary',{name:'Chi tiết công việc'});if(await panel.count())await panel.getByRole('button',{name:'Đóng chi tiết',exact:true}).click();
  await page.getByRole('tab',{name:'Danh sách',exact:true}).click();
  await page.screenshot({path:'outputs/clickup-inline-subtasks.png'});
  for (const width of [1024,768,375]) { await page.setViewportSize({width,height:900});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)); }
  await page.getByRole('button',{name:'Hiện dự án',exact:true}).click();
  const sidebar=page.getByRole('complementary',{name:'Không gian làm việc'});
  assert(await sidebar.isVisible());
  await sidebar.getByRole('navigation',{name:'Dự án',exact:true}).getByRole('button',{name:'Học tập & phát triển',exact:true}).click();
  assert(await sidebar.isHidden());
  console.log('PASS: Responsive table scrolling and project sidebar on mobile.');
  assert.deepEqual(errors,[]);console.log('3 hierarchy groups passed; zero JavaScript errors.');
} catch(error) { await page.screenshot({path:'outputs/hierarchy-failure.png'});throw error; }
finally { await browser.close(); }
