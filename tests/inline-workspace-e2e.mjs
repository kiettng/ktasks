import { selectChoice, assertBadgeColor } from './select-choice.mjs';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createWorkspace, STORAGE_KEY, parseWorkspace, relativeDate } from '../lib/model.ts';
const {chromium}=createRequire(import.meta.url)(process.env.MYNOTE_PLAYWRIGHT || 'playwright');
const browser=await chromium.launch({channel:'msedge',headless:true});
const context=await browser.newContext({viewport:{width:1600,height:1050},locale:'vi-VN',reducedMotion:'reduce'});
const workspace=createWorkspace();
workspace.projects[0].fields.push(
  {id:'notes',name:'Ghi chú riêng',type:'text',options:[],rules:[]},
  {id:'estimate',name:'Ước tính',type:'number',options:[],rules:[]},
  {id:'approved',name:'Đã duyệt',type:'checkbox',options:[],rules:[]},
);
await context.addInitScript(({key,json})=>{if(!localStorage.getItem(key)){localStorage.setItem(key,json);localStorage.setItem('mynote.focus.preferences',JSON.stringify({view:'table'}));}},{key:STORAGE_KEY,json:JSON.stringify(workspace)});
const page=await context.newPage();page.setDefaultTimeout(15000);
const errors=[];page.on('pageerror',e=>errors.push(e.message));
const saved=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),STORAGE_KEY);
async function until(check){for(let i=0;i<60;i++){const data=await saved();if(check(data))return data;await page.waitForTimeout(50);}throw Error('Inline change was not persisted.');}
const panel=()=>page.getByRole('complementary',{name:'Chi tiết công việc',exact:true});
const modal=()=>page.getByRole('dialog');
try{
  await page.goto(process.env.MYNOTE_URL || 'http://127.0.0.1:1420/',{waitUntil:'networkidle'});
  await panel().getByRole('button',{name:'Đóng chi tiết',exact:true}).click();
  assert.equal(await page.getByRole('tab',{name:'Bảng',exact:true}).count(),0);
  assert.equal(await page.getByRole('tab',{name:'Danh sách',exact:true}).getAttribute('aria-selected'),'true');
  await page.locator('.focus-add-button').click();
  const quick=page.getByRole('form',{name:'Thêm task nhanh'});
  await quick.getByRole('textbox',{name:'Tên công việc',exact:true}).fill('Task tạo ngay ngoài danh sách');
  await quick.getByLabel('Trạng thái task nhanh').selectOption('doing');
  await selectChoice(page, quick.getByLabel('Ưu tiên task nhanh'), 'high');
  await quick.getByLabel('Hạn task nhanh').fill(relativeDate(1));
  await selectChoice(page, quick.getByLabel('Hạng mục',{exact:true}), 'Phát triển');
  await quick.getByRole('button',{name:'Thêm task',exact:true}).click();
  const stored=await until(d=>d.tasks.some(t=>t.title==='Task tạo ngay ngoài danh sách'));
  const id=stored.tasks.find(t=>t.title==='Task tạo ngay ngoài danh sách').id;
  const row=()=>page.locator(`[data-task-id="${id}"]`);
  assert.equal(await modal().count(),0);assert.equal(await panel().count(),0);
  console.log('PASS: Legacy Table preference migrates to List; task creation stays on the main screen.');
  await row().getByRole('button',{name:'Sửa tên: Task tạo ngay ngoài danh sách',exact:true}).click();
  const title=row().getByRole('textbox',{name:'Sửa tên: Task tạo ngay ngoài danh sách',exact:true});
  await title.fill('Task đã sửa trực tiếp');await title.press('Enter');
  await until(d=>d.tasks.find(t=>t.id===id).title==='Task đã sửa trực tiếp');
  await selectChoice(page, row().getByLabel('Ưu tiên: Task đã sửa trực tiếp',{exact:true}), 'low');
  await row().getByRole('button',{name:'Sửa hạn: Task đã sửa trực tiếp',exact:true}).click();
  await row().getByLabel('Hạn hoàn thành: Task đã sửa trực tiếp',{exact:true}).fill(relativeDate(3));
  await row().getByLabel('Hạn hoàn thành: Task đã sửa trực tiếp',{exact:true}).press('Tab');
  await selectChoice(page, row().getByLabel('Hạng mục',{exact:true}), 'Thiết kế');
  for(const [field,value] of [['Ghi chú riêng','Sửa tại chỗ'],['Ước tính','16']]){
    await row().getByRole('button',{name:`Sửa ${field}: Task đã sửa trực tiếp`,exact:true}).click();
    await row().getByLabel(field,{exact:true}).fill(value);
    await row().getByRole('button',{name:'Xong',exact:true}).click();
  }
  await row().getByLabel('Đã duyệt',{exact:true}).check();
  await until(d=>{const t=d.tasks.find(t=>t.id===id);return t.priority==='low'&&t.due===relativeDate(3)&&t.values.notes==='Sửa tại chỗ'&&t.values.estimate===16&&t.values.approved===true;});
  assert.equal(await panel().count(),0);
  console.log('PASS: Main List edits name, priority, due date, dropdown, text, number and checkbox without opening details.');
  await page.locator('.focus-add-button').click();
  await page.getByRole('form',{name:'Thêm task nhanh'}).getByLabel('Tên công việc',{exact:true}).fill('Draft giữ lại khi mở chi tiết');
  await page.getByRole('button',{name:'Mở biểu mẫu chi tiết',exact:true}).click();
  assert.equal(await modal().getByRole('textbox',{name:'Tên công việc *',exact:true}).inputValue(),'Draft giữ lại khi mở chi tiết');
  await modal().getByRole('button',{name:'Hủy',exact:true}).click();
  await page.getByRole('button',{name:'Tùy chỉnh trường',exact:true}).click();
  await modal().getByRole('button',{name:'Mở bảng màu: Màu lựa chọn 1',exact:true}).click();
  await modal().getByLabel('Màu lựa chọn 1',{exact:true}).fill('#ef4444');
  await modal().getByRole('button',{name:'Đóng bảng màu',exact:true}).click();
  await modal().getByLabel('Tên lựa chọn 1',{exact:true}).fill('Thiết kế mới');
  await modal().getByRole('button',{name:'Mở bảng màu: Màu lựa chọn mới',exact:true}).click();
  await modal().getByLabel('Màu lựa chọn mới',{exact:true}).fill('#f59e0b');
  await modal().getByRole('button',{name:'Đóng bảng màu',exact:true}).click();
  await modal().getByLabel('Tên lựa chọn mới',{exact:true}).fill('Kiểm thử');
  await modal().getByRole('button',{name:'Thêm lựa chọn',exact:true}).click();
  await page.screenshot({path:'outputs/inline-dropdown-editor.png'});
  await modal().getByRole('button',{name:'Lưu cấu hình',exact:true}).click();
  await until(d=>d.tasks.find(t=>t.id===id).values.category==='Thiết kế mới');
  const options=(await saved()).projects[0].fields[0];
  assert(options.rules.some(r=>r.operator==='eq'&&r.value==='Kiểm thử'&&r.color==='#f59e0b'));
  await selectChoice(page, row().getByLabel('Hạng mục',{exact:true}), 'Kiểm thử');
  await assertBadgeColor(row().getByLabel('Hạng mục',{exact:true}),'#f59e0b');
  parseWorkspace(await saved());
  console.log('PASS: Dropdown colors are configured while adding options; renaming preserves selected values and solid labels stay readable.');
  await page.reload({waitUntil:'networkidle'});
  await page.getByRole('button',{name:'Task đã sửa trực tiếp',exact:true}).waitFor();
  assert.equal((await saved()).tasks.find(t=>t.id===id).values.category,'Kiểm thử');
  await page.getByRole('tab',{name:'Board',exact:true}).click();assert(await page.locator('.board').isVisible());
  assert.equal(await page.getByRole('tab',{name:'Bảng',exact:true}).count(),0);
  console.log('PASS: Reload preserves changes and Board remains available.');
  await page.getByRole('navigation',{name:'Điều hướng chính',exact:true}).getByRole('button',{name:/^Công việc/}).click();
  await page.getByRole('tab',{name:'Danh sách',exact:true}).click();
  await page.locator('.focus-add-button').click();
  const allQuick=page.getByRole('form',{name:'Thêm task nhanh'});
  await allQuick.getByLabel('Dự án task nhanh',{exact:true}).selectOption('personal');
  await allQuick.getByLabel('Tên công việc',{exact:true}).fill('Task ở tất cả dự án');
  await allQuick.getByRole('button',{name:'Thêm task',exact:true}).click();
  await until(d=>d.tasks.some(t=>t.title==='Task ở tất cả dự án'&&t.projectId==='personal'));
  await page.getByRole('button',{name:'Tạo dự án',exact:true}).click();
  await modal().getByRole('textbox',{name:/Tên dự án/}).fill('Dự án trống');
  await modal().getByRole('button',{name:'Tạo dự án',exact:true}).click();
  await page.locator('.focus-add-button').click();
  const emptyQuick=page.getByRole('form',{name:'Thêm task nhanh'});
  await emptyQuick.getByLabel('Tên công việc',{exact:true}).fill('Task đầu tiên');
  await emptyQuick.getByRole('button',{name:'Thêm task',exact:true}).click();
  await until(d=>d.tasks.some(t=>t.title==='Task đầu tiên'&&t.projectId===d.projects.find(p=>p.name==='Dự án trống').id));
  assert.equal(await modal().count(),0);
  console.log('PASS: Quick creation works in All Tasks with project selection and in an empty project.');
  assert.deepEqual(errors,[]);console.log('5 groups passed; zero JavaScript errors.');
}catch(error){await page.screenshot({path:'outputs/inline-failure.png'});throw error;}
finally{await browser.close();}
