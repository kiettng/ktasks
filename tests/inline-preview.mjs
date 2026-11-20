import { selectChoice } from './select-choice.mjs';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { createWorkspace, STORAGE_KEY, relativeDate } from '../lib/model.ts';
const { chromium } = createRequire(import.meta.url)(process.env.MYNOTE_PLAYWRIGHT || 'playwright');
const browser = await chromium.launch({channel:'msedge',headless:true});
const context = await browser.newContext({viewport:{width:1440,height:960},locale:'vi-VN',reducedMotion:'reduce'});
const data=createWorkspace();
data.statusColors={inbox:'#64748b',doing:'#2563eb',done:'#15803d'};
data.projects[0].fields[0].rules=[{operator:'eq',value:'Thiết kế',color:'#7c3aed'},{operator:'eq',value:'Phát triển',color:'#2563eb'},{operator:'eq',value:'Nội dung',color:'#f59e0b'}];
data.tasks[0].subtasks=[{id:'one',title:'Bổ sung thao tác sửa ngay tại danh sách',done:true},{id:'two',title:'Kiểm tra màu trạng thái và dropdown',done:false}];
await context.addInitScript(({key,json})=>{if(!localStorage.getItem(key))localStorage.setItem(key,json);},{key:STORAGE_KEY,json:JSON.stringify(data)});
const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
async function capture(name){await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:`outputs/inline-${name}.png`});}
try{
  await page.goto(process.env.MYNOTE_URL || 'http://127.0.0.1:1420/',{waitUntil:'networkidle'});
  await page.getByRole('complementary',{name:'Chi tiết công việc',exact:true}).getByRole('button',{name:'Đóng chi tiết',exact:true}).click();
  await capture('list');
  const row=page.locator('[data-task-id="sample-0"]');
  await row.getByRole('button',{name:'Sửa tên: Hoàn thiện giao diện trang chủ',exact:true}).click();
  await row.getByRole('textbox',{name:'Sửa tên: Hoàn thiện giao diện trang chủ',exact:true}).fill('Hoàn thiện giao diện và thao tác nhanh');
  await capture('edit');
  await row.getByRole('textbox').press('Enter');
  await page.locator('.focus-add-button').click();
  const form=page.getByRole('form',{name:'Thêm task nhanh'});
  await form.getByLabel('Tên công việc',{exact:true}).fill('Kiểm tra và phát hành MYNOTE');
  await form.getByLabel('Trạng thái task nhanh').selectOption('doing');
  await selectChoice(page, form.getByLabel('Ưu tiên task nhanh'), 'high');
  await form.getByLabel('Hạn task nhanh').fill(relativeDate(1));
  await selectChoice(page, form.getByLabel('Hạng mục',{exact:true}), 'Phát triển');
  await form.locator('.quick-task-heading').click();
  await capture('quick');
  await form.getByRole('button',{name:'Hủy',exact:true}).click();
  await page.getByRole('button',{name:'Tùy chỉnh trường',exact:true}).click();
  const dialog=page.getByRole('dialog');
  await dialog.getByRole('button',{name:'Mở bảng màu: Màu lựa chọn mới',exact:true}).click();
  await dialog.getByLabel('Màu lựa chọn mới',{exact:true}).fill('#db2777');
  await dialog.getByRole('button',{name:'Đóng bảng màu',exact:true}).click();
  await dialog.getByLabel('Tên lựa chọn mới',{exact:true}).fill('Kiểm thử');
  await dialog.getByRole('button',{name:'Thêm lựa chọn',exact:true}).click();
  await capture('dropdown');
  await dialog.getByRole('button',{name:'Lưu cấu hình',exact:true}).click();
  for(const width of [1024,768,375]){
    await page.setViewportSize({width,height:900});
    await page.locator('.focus-add-button').click();
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    if(width===375)await capture('mobile-quick');
    await page.getByRole('button',{name:'Đóng thêm task nhanh',exact:true}).click();
  }
  assert.deepEqual(errors,[]);console.log('Captured List, inline edit, quick task and dropdown color editor; responsive check passed.');
}finally{await browser.close();}
