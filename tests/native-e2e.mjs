import { pastelColor } from '../lib/row-formatting.ts';
import { selectChoice, choiceValue, assertBadgeColor } from './select-choice.mjs';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { tmpdir } from 'node:os';
import { DatabaseSync } from 'node:sqlite';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.MYNOTE_PLAYWRIGHT || 'playwright');
const executable = process.env.MYNOTE_EXE || resolve(existsSync('outputs/release/KTask.exe')?'outputs/release/KTask.exe':existsSync('outputs/release/KTASKS.exe')?'outputs/release/KTASKS.exe':existsSync('outputs/release/MYTASK.exe')?'outputs/release/MYTASK.exe':'outputs/release/MYNOTE.exe');
const qaDirectory = mkdtempSync(join(tmpdir(), 'mynote-qa-'));
if (!existsSync(executable)) throw new Error('Build the native executable first: ' + executable);
mkdirSync('outputs', { recursive: true });
let child, browser, page, original;
const errors = [];
const delay = ms => new Promise(r => setTimeout(r, ms));
async function command(name, args) { return page.evaluate(({ name,args }) => window.__TAURI_INTERNALS__.invoke(name,args), {name,args}); }
async function openApp(binary=executable) {
  child = spawn(binary, [], { windowsHide:true, stdio:'ignore', env:{...process.env,MYNOTE_QA_DATA_DIR:qaDirectory,WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS:'--remote-debugging-port=9226'} });
  let lastError;
  for (let i=0;i<60;i++) {
    if (child.exitCode !== null) throw new Error('QA process exited before its WebView2 connection became available.');
    try { browser = await chromium.connectOverCDP('http://127.0.0.1:9226',{timeout:1000}); break; }
    catch(error) { lastError=error;await delay(500); }
  }
  if (!browser) throw lastError;
  for(let i=0;i<60;i++) { page=browser.contexts().flatMap(c=>c.pages()).find(p=>p.url().includes('tauri.localhost')); if(page)break;await delay(200); }
  if(!page)throw new Error('Native WebView2 page not found.');
  page.setDefaultTimeout(15000);page.on('pageerror',e=>errors.push(e.message));
  await page.getByRole('heading',{name:/Website cá nhân|Tổng quan công việc|Native kiểm thử/}).first().waitFor();
  await page.evaluate(()=>document.fonts.ready);
}
async function closeApp() {
  const process = child;
  await command('plugin:window|close',{label:'main'}).catch(error=>{ if(!page.isClosed())throw error; });
  for(let i=0;i<100&&process.exitCode===null;i++)await delay(100);
  assert.notEqual(process.exitCode,null,'Native window should flush data and close.');
  await browser?.close().catch(()=>{});browser=null;page=null;
}
async function snapshot() {
  for(let i=0;i<60;i++) {
    const state=await command('read_workspace');
    if(state.json)return state;
    await delay(50);
  }
  throw new Error('SQLite snapshot was not initialized.');
}
async function storedWhen(check) {
  for(let i=0;i<60;i++) {
    const data=JSON.parse((await snapshot()).json);
    if(check(data))return data;
    await delay(50);
  }
  throw new Error('Native write queue did not commit the expected workspace.');
}
try {
  let legacyTitle;
  if(process.env.MYNOTE_QA_LEGACY_EXE){
    await openApp(process.env.MYNOTE_QA_LEGACY_EXE);const before=await snapshot();const legacy=JSON.parse(before.json);legacyTitle='Legacy MYNOTE giữ lại';legacy.tasks[0].title=legacyTitle;
    await command('save_workspace',{json:JSON.stringify(legacy),expectedRevision:before.revision});await closeApp();
  }
  await openApp(); original=await snapshot();
  assert((await page.title()).includes('KTASKS'));assert(await page.locator('.workspace-brand').getByText('KTASKS',{exact:true}).isVisible());
  if(legacyTitle){assert(JSON.parse(original.json).tasks.some(t=>t.title===legacyTitle));console.log('PASS: KTASKS opens the exact SQLite and WebView2 profile created by the legacy release without losing data.');}
  writeFileSync('outputs/native-before-qa.json',original.json);
  assert(original.databasePath.endsWith('mynote.sqlite3'));
  assert.equal(resolve(original.databasePath), resolve(qaDirectory, 'mynote.sqlite3'), 'QA must never edit the normal user database.');
  assert(existsSync(join(qaDirectory,'webview')), 'WebView2 must also use the private QA profile.');
  const nativeUrl=page.url();
  assert(nativeUrl.startsWith('http://tauri.localhost'),'Must run packaged assets, not a localhost development server.');
  console.log('PASS: Native executable loads packaged frontend and SQLite.');
  await page.getByRole('button',{name:'Tạo dự án',exact:true}).click();
  const dialog=page.getByRole('dialog');
  await dialog.getByRole('textbox',{name:/Tên dự án/}).fill('Native kiểm thử');
  await dialog.getByRole('button',{name:'Icon Website',exact:true}).click();
  await dialog.getByLabel('Màu dự án tùy chọn',{exact:true}).fill('#2c688f');
  await dialog.getByRole('button',{name:'Tạo dự án',exact:true}).click();
  assert.equal(await page.getByRole('tab',{name:'Bảng',exact:true}).count(),0);
  await page.getByRole('button',{name:'Tùy chỉnh trường',exact:true}).click();
  await dialog.getByRole('button',{name:'Thêm trường',exact:true}).click();
  await dialog.getByLabel('Tên trường',{exact:true}).fill('Phân loại');
  await dialog.getByLabel('Kiểu dữ liệu',{exact:true}).selectOption('select');
  for (const [label,color] of [['Kiểm thử','#f59e0b'],['Phát triển','#2563eb']]) {
    await dialog.getByRole('button',{name:'Mở bảng màu: Màu lựa chọn mới',exact:true}).click();
    assert.equal(await dialog.getByRole('button',{name:/^Chọn màu /}).count(),12);
    await dialog.getByLabel('Màu lựa chọn mới',{exact:true}).fill(color);
    await dialog.getByRole('button',{name:'Đóng bảng màu',exact:true}).click();
    await dialog.getByLabel('Tên lựa chọn mới',{exact:true}).fill(label);
    await dialog.getByRole('button',{name:'Thêm lựa chọn',exact:true}).click();
  }
  for(const [name,type] of [['PMIS','checkbox'],['Nội dung','text']]){await dialog.getByRole('button',{name:'Thêm trường',exact:true}).click();await dialog.getByLabel('Tên trường',{exact:true}).fill(name);await dialog.getByLabel('Kiểu dữ liệu',{exact:true}).selectOption(type);}
  await dialog.getByRole('button',{name:'Lưu cấu hình',exact:true}).click();
  console.log('PASS: Native dropdown options accept colors while being added.');
  await page.locator('.focus-add-button').click();
  const quick=page.getByRole('form',{name:'Thêm task nhanh'});
  await quick.getByLabel('Tên công việc',{exact:true}).fill('Native task draft');
  await selectChoice(page, quick.getByLabel('Phân loại',{exact:true}), 'Kiểm thử');
  await quick.getByRole('button',{name:'Thêm task',exact:true}).click();
  await page.getByRole('button',{name:'Native task draft',exact:true}).waitFor();
  const initialData=await storedWhen(data=>data.tasks.some(t=>t.title==='Native task draft'));
  const nativeTaskId=initialData.tasks.find(t=>t.title==='Native task draft').id;
  const classificationId=initialData.projects.find(p=>p.name==='Native kiểm thử').fields[0].id;
  const parentRow=page.locator('[data-task-id="'+nativeTaskId+'"]');
  await parentRow.getByRole('button',{name:'Sửa tên: Native task draft',exact:true}).click();
  await parentRow.getByRole('textbox',{name:'Sửa tên: Native task draft',exact:true}).fill('Native task');
  await parentRow.getByRole('textbox',{name:'Sửa tên: Native task draft',exact:true}).press('Enter');
  await selectChoice(page, parentRow.getByLabel('Ưu tiên: Native task',{exact:true}), 'high');
  await parentRow.getByRole('button',{name:'Sửa hạn: Native task',exact:true}).click();
  await parentRow.getByLabel('Hạn hoàn thành: Native task',{exact:true}).fill('2026-11-21');
  await parentRow.getByLabel('Hạn hoàn thành: Native task',{exact:true}).press('Tab');
  await selectChoice(page, parentRow.getByLabel('Trạng thái: Native task',{exact:true}), 'doing');
  await selectChoice(page, parentRow.getByLabel('Phân loại',{exact:true}), 'Phát triển');
  await assertBadgeColor(parentRow.getByLabel('Phân loại',{exact:true}),'#2563eb');
  assert.equal(await page.getByRole('dialog').count(),0);
  assert.equal(await page.getByRole('complementary',{name:'Chi tiết công việc',exact:true}).count(),0);
  console.log('PASS: Native quick creation and direct name/status/priority/date/dropdown editing work without a detail panel; Table is removed.');
  await parentRow.getByRole('combobox',{name:'Ưu tiên: Native task',exact:true}).click();
  assert((await page.getByRole('listbox').boundingBox()).width>=220);
  assert.equal(await page.getByRole('option',{name:'Cao',exact:true}).locator('.task-choice-label').count(),1);await page.keyboard.press('Escape');
  await parentRow.getByRole('combobox',{name:'Phân loại',exact:true}).click();
  assert.equal(await page.getByRole('listbox').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(255, 255, 255)');
  await assertBadgeColor(page.getByRole('option',{name:'Kiểm thử',exact:true}).locator('.task-choice-label'),'#f59e0b');
  await assertBadgeColor(page.getByRole('option',{name:'Phát triển',exact:true}).locator('.task-choice-label'),'#2563eb');await page.keyboard.press('Escape');
  console.log('PASS: Packaged priority/category menus use individual colors on white surfaces and support Escape.');
  await parentRow.getByRole('button',{name:'Thêm công việc con: Native task',exact:true}).click();
  await page.getByLabel('Tên công việc con mới: Native task',{exact:true}).fill('Native subtask');
  await page.getByLabel('Tên công việc con mới: Native task',{exact:true}).press('Enter');
  assert.equal(await page.locator('.hierarchy-child-row').count(),1);
  await page.getByLabel('Hoàn thành công việc con: Native subtask',{exact:true}).check();
  const childName=page.getByLabel('Sửa công việc con: Native subtask',{exact:true});
  await childName.fill('Native subtask edited');await childName.press('Enter');
  await parentRow.getByRole('button',{name:'Thêm công việc con: Native task',exact:true}).click();
  const newChild=page.getByLabel('Tên công việc con mới: Native task',{exact:true});
  await newChild.fill('Native inline subtask');await newChild.press('Enter');
  assert.equal(await page.locator('.hierarchy-child-row').count(),2);
  await parentRow.getByRole('button',{name:'Thu công việc con: Native task',exact:true}).click();
  assert.equal(await page.locator('.hierarchy-child-row').count(),0);
  await parentRow.getByRole('button',{name:'Bung công việc con: Native task',exact:true}).click();
  await page.screenshot({path:'outputs/native-hierarchy.png'});
  console.log('PASS: Native sidebar and inline subtasks support complete, rename, add and expand/collapse.');
  await selectChoice(page, page.getByLabel('Cỡ chữ giao diện',{exact:true}), 'large');
  assert.equal(await parentRow.locator('.hierarchy-task-title').evaluate(el=>getComputedStyle(el).fontSize),'18px');
  await page.getByRole('button',{name:'Ẩn hiện và độ rộng cột',exact:true}).click();
  await page.getByRole('region',{name:'Thiết lập cột',exact:true}).getByRole('checkbox',{name:'Hạn hoàn thành',exact:true}).uncheck();
  await page.getByLabel('Độ rộng: Phân loại',{exact:true}).fill('220');await page.getByLabel('Độ rộng: Phân loại',{exact:true}).press('Enter');
  await page.getByRole('button',{name:'Đóng thiết lập cột',exact:true}).click();
  assert.equal(await page.locator('th[data-column-id="due"]').count(),0);
  assert(Math.abs((await page.locator('th[data-column-id="field:'+classificationId+'"]').boundingBox()).width-220)<2);
  console.log('PASS: Packaged font scale, visibility and numeric column resizing work with aligned subtask rows.');
  await page.getByRole('button',{name:'Di chuyển cột Ưu tiên',exact:true}).dragTo(page.locator('th[data-column-id="name"]'));
  assert.equal(await page.locator('.hierarchy-table th').first().getAttribute('data-column-id'),'priority');
  assert.equal(await page.locator('.hierarchy-child-row td').first().getAttribute('data-column-id'),'priority');
  console.log('PASS: Native column drag/drop reorders headers and subtask cells together.');
  const pmisId=initialData.projects.find(p=>p.name==='Native kiểm thử').fields.find(f=>f.name==='PMIS').id;
  const nativeNoteId=initialData.projects.find(p=>p.name==='Native kiểm thử').fields.find(f=>f.name==='Nội dung').id;
  await parentRow.getByRole('checkbox',{name:'PMIS',exact:true}).check();
  await page.getByRole('button',{name:'Định dạng màu hàng',exact:true}).click();await dialog.getByRole('button',{name:'Thêm quy tắc hàng',exact:true}).click();await dialog.getByRole('button',{name:'Lưu định dạng',exact:true}).click();
  await storedWhen(d=>d.tasks.find(t=>t.id===nativeTaskId).values[pmisId]===true&&d.projects.find(p=>p.name==='Native kiểm thử').rowRules?.length===1);
  const purple=parentRow.locator('td').first();const expectedRow='rgb('+pastelColor('#7c3aed').slice(1).match(/.{2}/g).map(v=>parseInt(v,16)).join(', ')+')';assert.equal(await purple.evaluate(el=>getComputedStyle(el).backgroundColor),expectedRow);
  const checkboxCell=parentRow.locator('td[data-column-id="field:'+pmisId+'"]'),checkbox=checkboxCell.getByRole('checkbox');const cb=await checkbox.boundingBox(),cellBox=await checkboxCell.boundingBox();assert(Math.abs(cb.x+cb.width/2-cellBox.x-cellBox.width/2)<2);
  console.log('PASS: Native checkbox alignment and whole-row conditional colors follow PMIS and persist in SQLite.');
  await page.getByRole('button',{name:'Ẩn hiện và độ rộng cột',exact:true}).click();await page.getByRole('button',{name:'Xuống dòng: Tên công việc',exact:true}).click();await page.getByRole('button',{name:'Xuống dòng: Nội dung',exact:true}).click();await page.getByRole('button',{name:'Đóng thiết lập cột',exact:true}).click();
  await parentRow.getByRole('button',{name:'Sửa Nội dung: Native task',exact:true}).click();await parentRow.getByRole('textbox',{name:'Nội dung',exact:true}).fill('Dòng thứ nhất\nDòng thứ hai được lưu trong SQLite');await parentRow.getByRole('button',{name:'Xong',exact:true}).click();
  assert.equal(await parentRow.locator('td[data-column-id="field:'+nativeNoteId+'"] .custom-value').evaluate(el=>getComputedStyle(el).whiteSpace),'pre-wrap');
  console.log('PASS: Native per-column wrap supports multiline text editing.');
  async function choose(label,option){await page.getByRole('combobox',{name:label,exact:true}).click();await page.getByRole('option',{name:option,exact:true}).click();}
  await page.getByRole('button',{name:'Thiết lập sắp xếp',exact:true}).click();await choose('Sắp xếp theo','Phân loại');await choose('Chiều sắp xếp','Giảm dần');await page.getByRole('button',{name:'Đóng sắp xếp',exact:true}).click();
  await choose('Nhóm theo','Nhóm: Phân loại');
  // The empty dropdown destination remains present in Board and group creation presets its value.
  await page.getByRole('tab',{name:'Board',exact:true}).click();
  await page.locator('.board-column[data-group="Kiểm thử"]').getByRole('button',{name:'Thêm công việc Kiểm thử',exact:true}).click();
  assert.equal(await dialog.getByRole('combobox',{name:'Phân loại',exact:true}).getAttribute('data-value'),'Kiểm thử');
  await dialog.getByRole('button',{name:'Hủy',exact:true}).click();
  const groupedCard=page.locator('.task-card').filter({has:page.getByRole('button',{name:'Native task',exact:true})});
  await groupedCard.dragTo(page.locator('.board-column[data-group="Kiểm thử"]'));await storedWhen(d=>d.tasks.find(t=>t.title==='Native task').values[classificationId]==='Kiểm thử');
  await groupedCard.dragTo(page.locator('.board-column[data-group="Phát triển"]'));await storedWhen(d=>d.tasks.find(t=>t.title==='Native task').values[classificationId]==='Phát triển');
  console.log('PASS: Native custom sorting and grouping controls work; grouped creation and Board drops update the configured field.');
  await page.getByRole('button',{name:'Tùy chỉnh trường',exact:true}).click();
  await dialog.getByRole('button',{name:'Mở bảng màu: Màu ưu tiên Cao',exact:true}).click();await page.getByRole('button',{name:'Chọn màu Hồng',exact:true}).click();
  await dialog.getByLabel('Màu Đang làm',{exact:true}).fill('#0284c7');await dialog.getByRole('button',{name:'Lưu cấu hình',exact:true}).click();
  await storedWhen(d=>d.priorityColors?.high==='#db2777'&&d.statusColors.doing==='#0284c7');
  await choose('Nhóm theo','Nhóm: Ưu tiên');assert.equal(await page.locator('.board-column[data-group="Cao"]').evaluate(el=>getComputedStyle(el).backgroundColor),'rgba(219, 39, 119, 0.075)');
  await choose('Nhóm theo','Nhóm: Trạng thái');assert.equal(await page.locator('.board-column[data-group="Đang làm"]').evaluate(el=>getComputedStyle(el).backgroundColor),'rgba(2, 132, 199, 0.075)');
  await page.getByRole('tab',{name:'Danh sách',exact:true}).click();
  console.log('PASS: Configured priority/status colors reach native Board backgrounds and persist in SQLite.');
  await page.getByRole('button',{name:/^Native task/}).click();
  const details=page.getByRole('complementary',{name:'Chi tiết công việc',exact:true});
  assert(await details.getByLabel('Hoàn thành subtask: Native subtask edited',{exact:true}).isChecked());
  await details.getByRole('button',{name:'Mở rộng chi tiết',exact:true}).click();
  await details.getByRole('button',{name:'Thu gọn chi tiết',exact:true}).click();
  await details.getByRole('button',{name:'Đóng chi tiết',exact:true}).click();
  await page.getByRole('tab',{name:'Board',exact:true}).click();
  const card=page.locator('.task-card').filter({hasText:'Native task'});
  const doneColumn=page.locator('.board-column').filter({has:page.getByRole('button',{name:'Thêm công việc Hoàn thành',exact:true})});
  await card.dragTo(doneColumn);
  await page.waitForFunction(()=>document.querySelector('.board-column:last-child .task-card'));
  await storedWhen(data=>data.tasks.find(t=>t.title==='Native task')?.status==='done');
  await page.getByRole('tab',{name:'Danh sách',exact:true}).click();
  await page.getByRole('button',{name:'Native task',exact:true}).click();
  console.log('PASS: HTML5 Board drag/drop works in the native Windows WebView2.');
  await details.getByLabel('Ghi chú công việc',{exact:true}).fill('Saved by native close while the notes field is still focused.');
  await page.screenshot({path:'outputs/native-desktop.png'});
  await closeApp();
  const database=new DatabaseSync(original.databasePath,{readOnly:true});
  const stored=JSON.parse(database.prepare('SELECT json FROM workspace WHERE id=1').get().json);database.close();
  const task=stored.tasks.find(t=>t.title==='Native task');
  assert.equal(task.description,'Saved by native close while the notes field is still focused.');
  assert.equal(task.values[pmisId],true);assert(task.values[nativeNoteId].includes('\n'));assert.equal(task.priority,'high');assert.equal(stored.priorityColors.high,'#db2777');
  assert.equal(task.due,'2026-11-21');
  assert.equal(task.values[classificationId],'Phát triển');
  assert.equal(stored.projects.find(p=>p.name==='Native kiểm thử').fields[0].rules.find(r=>r.value==='Kiểm thử').color,'#f59e0b');
  assert.equal(task.subtasks[0].done,true);
  assert.equal(task.subtasks[0].title,'Native subtask edited');
  assert.equal(task.subtasks[1].title,'Native inline subtask');
  assert.equal(stored.projects.find(p=>p.name==='Native kiểm thử').icon,'globe');
  assert.equal(stored.projects.find(p=>p.name==='Native kiểm thử').color,'#2c688f');
  console.log('PASS: Real SQLite preserves task, icon, color and subtask; closing commits a focused notes field.');
  await openApp();
  await page.getByRole('navigation',{name:'Dự án',exact:true}).getByRole('button',{name:'Native kiểm thử',exact:true}).click();
  await page.getByRole('button',{name:/^Native task/}).click();
  assert.equal(await page.getByRole('complementary',{name:'Chi tiết công việc',exact:true}).getByLabel('Ghi chú công việc',{exact:true}).inputValue(),task.description);
  assert.equal(JSON.parse((await snapshot()).json).tasks.find(t=>t.title==='Native task').subtasks[0].done,true);
  assert.equal(await choiceValue(page.getByLabel('Cỡ chữ giao diện',{exact:true})),'large');
  assert.equal(await page.locator('th[data-column-id="due"]').count(),0);
  assert(Math.abs((await page.locator('th[data-column-id="field:'+classificationId+'"]').boundingBox()).width-220)<2);
  assert.equal(await page.locator('.hierarchy-table th').first().getAttribute('data-column-id'),'priority');
  const viewConfig=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),'mynote.view.v1.'+encodeURIComponent('project:'+stored.projects.find(p=>p.name==='Native kiểm thử').id));assert.equal(viewConfig.sort,'field:'+classificationId);assert.equal(viewConfig.direction,'desc');
  console.log('PASS: Reopening restores SQLite, colors, column order, grouping, sorting and display preferences without a server.');
  assert(await page.locator('td[data-column-id="field:'+nativeNoteId+'"] .custom-value').first().evaluate(el=>getComputedStyle(el).whiteSpace==='pre-wrap'));
  await page.getByRole('tab',{name:'Docs',exact:true}).click();await page.getByRole('button',{name:'Tạo ghi chú',exact:true}).click();await page.getByRole('textbox',{name:'Tiêu đề ghi chú',exact:true}).fill('Ghi chú native KTASKS');await page.getByRole('textbox',{name:'Nội dung ghi chú',exact:true}).fill('Nội dung đang nhập khi đóng ứng dụng\nDòng thứ hai');await closeApp();
  const docsDb=new DatabaseSync(original.databasePath,{readOnly:true});const storedDocs=JSON.parse(docsDb.prepare('SELECT json FROM workspace WHERE id=1').get().json).projects.find(p=>p.name==='Native kiểm thử').docs;docsDb.close();assert(storedDocs[0].content.includes('Dòng thứ hai'));
  await openApp();await page.getByRole('navigation',{name:'Dự án',exact:true}).getByRole('button',{name:'Native kiểm thử',exact:true}).click();assert.equal(await page.getByRole('textbox',{name:'Tiêu đề ghi chú',exact:true}).inputValue(),'Ghi chú native KTASKS');assert((await page.getByRole('textbox',{name:'Nội dung ghi chú',exact:true}).inputValue()).includes('Dòng thứ hai'));
  console.log('PASS: Docs auto-save focused content on native close and restore it after restarting.');
  assert.deepEqual(errors,[]);
  const result={passed:process.env.MYNOTE_QA_LEGACY_EXE?16:15,legacyUpgradeChecked:!!process.env.MYNOTE_QA_LEGACY_EXE,errors,nativeUrl,databasePath:original.databasePath,executable};
  writeFileSync('outputs/native-release-results.json',JSON.stringify(result,null,2));
  console.log(JSON.stringify(result));
} catch(error) {
  if(page)await page.screenshot({path:'outputs/native-failure.png'}).catch(()=>{});
  console.error(error);process.exitCode=1;
} finally {
  if(original) {
    try {
      if(!page)await openApp();
      const current=await snapshot();
      await command('save_workspace',{json:original.json,expectedRevision:current.revision});
      await page.reload({waitUntil:'domcontentloaded'});
      await page.locator('.focus-header').waitFor();
      await closeApp();
      console.log('Restored isolated QA workspace after native QA.');
    } catch(error) { console.error('QA data restoration requires attention:',error);process.exitCode=1; }
  }
  await browser?.close().catch(()=>{});
}
