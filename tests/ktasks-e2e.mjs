import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createWorkspace, STORAGE_KEY, parseWorkspace } from '../lib/model.ts';
import { pastelColor } from '../lib/row-formatting.ts';
import { columnStorageKey } from '../lib/column-preferences.ts';
const {chromium}=createRequire(import.meta.url)(process.env.MYNOTE_PLAYWRIGHT||'playwright');
const browser=await chromium.launch({channel:'msedge',headless:true});
const context=await browser.newContext({viewport:{width:1741,height:830},locale:'vi-VN',reducedMotion:'reduce'});
const data=createWorkspace();
data.projects=[{id:'mlc',name:'MLC',description:'',color:'#7c3aed',icon:'rocket',fields:[{id:'pmis',name:'PMIS',type:'checkbox',options:[],rules:[]},{id:'category',name:'Hạng mục',type:'select',options:['Báo cáo','EFMS'],rules:[{operator:'eq',value:'Báo cáo',color:'#facc15'},{operator:'eq',value:'EFMS',color:'#2563eb'}]},{id:'note',name:'Nội dung',type:'text',options:[],rules:[]}]},{id:'kimsteel',name:'KIMSTEEL',description:'',color:'#10b981',icon:'briefcase',fields:[]}];
const long='Báo cáo tờ khai thuế GTGT TT80: chỉ tiêu 38 lấy số những hóa đơn kê khai trễ vào tháng này';
data.tasks=[{id:'first',projectId:'mlc',title:long,description:'',status:'inbox',priority:'low',due:'2026-12-11',values:{pmis:false,category:'Báo cáo',note:'Nội dung cần hiển thị thành nhiều dòng để đọc đầy đủ ngay trong danh sách công việc.'},createdAt:new Date().toISOString()},{id:'second',projectId:'mlc',title:'Làm lại HDSD dạng web EFMS',description:'',status:'done',priority:'medium',due:'2026-12-11',values:{pmis:false,category:'EFMS'},createdAt:new Date().toISOString()}];
await context.addInitScript(({key,json,columnKey})=>{if(!localStorage.getItem(key)){localStorage.setItem(key,json);localStorage.setItem('mynote.focus.preferences',JSON.stringify({view:'list',textScale:'small'}));localStorage.setItem(columnKey,JSON.stringify({widths:{name:420,'field:pmis':84,status:126,priority:118,due:124,'field:category':112,'field:note':240},hidden:['field:note'],order:['name','field:pmis','status','priority','due','field:category','field:note']}));}},{key:STORAGE_KEY,json:JSON.stringify(data),columnKey:columnStorageKey('project:mlc')});
const page=await context.newPage();page.setDefaultTimeout(15000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
const row=()=>page.locator('[data-task-id="first"]');
const details=()=>page.getByRole('complementary',{name:'Chi tiết công việc',exact:true});
async function choose(label,option,scope=page){await scope.getByRole('combobox',{name:label,exact:true}).click();await page.getByRole('option',{name:option,exact:true}).click();}
async function saved(check){await page.waitForFunction(({key,source})=>new Function('data','return '+source)(JSON.parse(localStorage.getItem(key))),{key:STORAGE_KEY,source:check});}
async function capture(name){const close=page.locator('.toast button[aria-label="Đóng thông báo"]');if(await page.getByRole('dialog').count()===0&&await close.isVisible())await close.click();await page.evaluate(async()=>{await document.fonts.ready;await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));});await page.screenshot({path:`outputs/ktasks-${name}.png`});}
const rgb=hex=>'rgb('+hex.slice(1).match(/.{2}/g).map(n=>parseInt(n,16)).join(', ')+')';
async function rowBackground(){return row().getByRole('cell').first().evaluate(el=>getComputedStyle(el).backgroundColor);}
try{
  await page.goto(process.env.MYNOTE_URL||'http://127.0.0.1:1420/',{waitUntil:'networkidle'});
  assert((await page.title()).includes('KTASKS'));await capture('reference');
  const cell=row().locator('td[data-column-id="field:pmis"]');const input=cell.getByRole('checkbox',{name:'PMIS',exact:true});const cellBox=await cell.boundingBox(),checkBox=await input.boundingBox();assert(Math.abs(checkBox.x+checkBox.width/2-cellBox.x-cellBox.width/2)<2);
  await details().getByRole('button',{name:'Đóng chi tiết',exact:true}).click();
  await page.getByRole('button',{name:'Ẩn hiện và độ rộng cột',exact:true}).click();
  await page.getByRole('checkbox',{name:'Nội dung',exact:true}).check();
  await page.getByRole('button',{name:'Xuống dòng: Tên công việc',exact:true}).click();await page.getByRole('button',{name:'Xuống dòng: Nội dung',exact:true}).click();
  await page.getByLabel('Độ rộng: Tên công việc',{exact:true}).fill('300');await page.getByLabel('Độ rộng: Tên công việc',{exact:true}).press('Enter');
  await page.getByRole('button',{name:'Đóng thiết lập cột',exact:true}).click();
  assert((await row().locator('.hierarchy-task-title').boundingBox()).height>35);
  assert.equal(await row().locator('td[data-column-id="field:note"] .custom-value').evaluate(el=>getComputedStyle(el).whiteSpace),'pre-wrap');
  await row().getByRole('button',{name:'Sửa Nội dung: '+long,exact:true}).click();const text=row().getByRole('textbox',{name:'Nội dung',exact:true});await text.fill('Dòng thứ nhất\nDòng thứ hai cần xuống dòng');await row().getByRole('button',{name:'Xong',exact:true}).click();
  await capture('wrap');
  console.log('PASS: Reference layout, centered checkbox and per-column word wrap including multiline inline editing.');
  await page.getByRole('button',{name:'Định dạng màu hàng',exact:true}).click();const dialog=page.getByRole('dialog');
  await dialog.getByRole('button',{name:'Thêm quy tắc hàng',exact:true}).click();assert.equal(await dialog.getByRole('combobox',{name:'Cột điều kiện 1',exact:true}).getAttribute('data-value'),'field:pmis');
  await dialog.getByRole('button',{name:'Lưu định dạng',exact:true}).click();
  await input.check();await saved("data.tasks[0].values.pmis===true");assert.equal(await rowBackground(),rgb(pastelColor('#7c3aed')));
  await input.uncheck();assert.notEqual(await rowBackground(),rgb(pastelColor('#7c3aed')));await input.check();
  await page.getByRole('button',{name:'Định dạng màu hàng',exact:true}).click();await dialog.getByRole('button',{name:'Thêm quy tắc hàng',exact:true}).click();await choose('Cột điều kiện 2','Trạng thái',dialog);
  await dialog.getByRole('button',{name:'Mở bảng màu: Màu hàng 2',exact:true}).click();await page.getByRole('button',{name:'Chọn màu Xanh dương',exact:true}).click();
  await dialog.getByRole('button',{name:'Lưu định dạng',exact:true}).click();assert.equal(await rowBackground(),rgb(pastelColor('#7c3aed')));
  await page.getByRole('button',{name:'Định dạng màu hàng',exact:true}).click();await dialog.getByRole('button',{name:'Đưa quy tắc 2 lên',exact:true}).click();await dialog.getByRole('button',{name:'Lưu định dạng',exact:true}).click();assert.equal(await rowBackground(),rgb(pastelColor('#2563eb')));
  await page.getByRole('button',{name:'Định dạng màu hàng',exact:true}).click();await dialog.getByRole('checkbox',{name:'Bật quy tắc 1',exact:true}).uncheck();await capture('rules');await dialog.getByRole('button',{name:'Lưu định dạng',exact:true}).click();assert.equal(await rowBackground(),rgb(pastelColor('#7c3aed')));
  console.log('PASS: Checkbox row formatting reacts immediately; first-match priority, reordering and disabling rules work.');
  await page.getByRole('tab',{name:'Docs',exact:true}).click();await page.getByRole('button',{name:'Tạo ghi chú',exact:true}).click();
  await page.getByRole('textbox',{name:'Tiêu đề ghi chú',exact:true}).fill('Ghi chú cuộc họp');await page.getByRole('textbox',{name:'Nội dung ghi chú',exact:true}).fill('Nội dung cuộc họp\n- Kiểm tra PMIS\n- Cập nhật báo cáo');await saved("data.projects[0].docs?.[0].content.includes('Kiểm tra PMIS')");
  await capture('docs');
  await page.reload({waitUntil:'networkidle'});assert.equal(await page.getByRole('textbox',{name:'Tiêu đề ghi chú',exact:true}).inputValue(),'Ghi chú cuộc họp');
  await page.getByRole('navigation',{name:'Dự án',exact:true}).getByRole('button',{name:'KIMSTEEL',exact:true}).click();assert.equal(await page.getByRole('textbox',{name:'Tiêu đề ghi chú',exact:true}).count(),0);
  await page.getByRole('button',{name:'Tạo ghi chú',exact:true}).click();await page.getByRole('textbox',{name:'Tiêu đề ghi chú',exact:true}).fill('Ghi chú KIMSTEEL');
  await page.getByRole('navigation',{name:'Dự án',exact:true}).getByRole('button',{name:'MLC',exact:true}).click();assert.equal(await page.getByRole('textbox',{name:'Tiêu đề ghi chú',exact:true}).inputValue(),'Ghi chú cuộc họp');
  page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Xóa ghi chú',exact:true}).click();assert.equal(await page.getByRole('textbox',{name:'Tiêu đề ghi chú',exact:true}).count(),0);await page.getByRole('button',{name:'Hoàn tác',exact:true}).click();
  assert.equal(await page.getByRole('textbox',{name:'Tiêu đề ghi chú',exact:true}).inputValue(),'Ghi chú cuộc họp');
  await page.getByRole('button',{name:'Chỉnh sửa dự án',exact:true}).click();await page.getByRole('button',{name:'Lưu dự án',exact:true}).click();assert.equal(await page.getByRole('textbox',{name:'Tiêu đề ghi chú',exact:true}).inputValue(),'Ghi chú cuộc họp');
  console.log('PASS: Project Docs create/edit/autosave/reload, project isolation, deletion/undo and project metadata edits preserve notes.');
  await page.getByRole('tab',{name:'Danh sách',exact:true}).click();assert.equal(await rowBackground(),rgb(pastelColor('#7c3aed')));
  assert((await row().locator('.hierarchy-task-title').boundingBox()).height>35);
  const persisted=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),STORAGE_KEY);parseWorkspace(JSON.parse(JSON.stringify(persisted)));assert.equal(persisted.projects[0].docs.length,1);assert.equal(persisted.projects[0].rowRules.length,2);
  await page.getByRole('button',{name:'Tùy chỉnh trường',exact:true}).click();await dialog.locator('.field-list-row').filter({hasText:'PMIS'}).getByRole('button').first().click();page.once('dialog',d=>d.accept());await dialog.getByRole('button',{name:'Xóa trường này',exact:true}).click();await dialog.getByRole('button',{name:'Lưu cấu hình',exact:true}).click();
  await saved("!data.projects[0].rowRules.some(r=>r.field==='field:pmis')");parseWorkspace(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),STORAGE_KEY));
  for(const width of [1024,768,375]){await page.setViewportSize({width,height:900});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await page.getByRole('tab',{name:'Docs',exact:true}).click();assert(await page.getByRole('textbox',{name:'Nội dung ghi chú',exact:true}).isVisible());await page.getByRole('tab',{name:'Danh sách',exact:true}).click();}
  assert.deepEqual(errors,[]);console.log('4 KTASKS feature groups passed; zero JavaScript errors.');
}catch(error){await capture('failure').catch(()=>{});throw error;}finally{await browser.close();}
