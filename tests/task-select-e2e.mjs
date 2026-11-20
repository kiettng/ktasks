import { assertBadgeColor } from './select-choice.mjs';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createWorkspace, STORAGE_KEY } from '../lib/model.ts';
const { chromium } = createRequire(import.meta.url)(process.env.MYNOTE_PLAYWRIGHT || 'playwright');
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'vi-VN', reducedMotion: 'reduce' });
const data = createWorkspace();
data.projects[0].fields[0].rules = [{operator:'eq',value:'Thiết kế',color:'#7c3aed'},{operator:'eq',value:'Phát triển',color:'#2563eb'},{operator:'eq',value:'Nội dung',color:'#facc15'}];
await context.addInitScript(({key,json}) => { if (!localStorage.getItem(key)) localStorage.setItem(key,json); }, {key:STORAGE_KEY,json:JSON.stringify(data)});
const page = await context.newPage(); page.setDefaultTimeout(12000);
const errors=[]; page.on('pageerror',e=>errors.push(e.message));
const details=()=>page.getByRole('complementary',{name:'Chi tiết công việc',exact:true});
const row=()=>page.locator('[data-task-id="sample-0"]');
const menu=()=>page.getByRole('listbox');
async function capture(name) { await page.evaluate(()=>document.fonts.ready); await page.screenshot({path:`outputs/select-${name}.png`}); }
async function assertColors() {
  assert.equal(await menu().evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(255, 255, 255)');
  for(const [label,rgb] of [['Thiết kế','#7c3aed'],['Phát triển','#2563eb'],['Nội dung','#facc15']]) {
    const option=page.getByRole('option',{name:label,exact:true});
    await assertBadgeColor(option.locator('.task-choice-label'),rgb);
  }
}
try {
  await page.goto(process.env.MYNOTE_URL||'http://127.0.0.1:1420/',{waitUntil:'networkidle'});
  await details().getByRole('button',{name:'Đóng chi tiết',exact:true}).click();
  const priority=row().getByRole('combobox',{name:'Ưu tiên: Hoàn thiện giao diện trang chủ',exact:true});
  await priority.click(); assert((await menu().boundingBox()).width>=220);
  assert.equal(await page.getByRole('option',{selected:true}).count(),1);
  assert.equal(await page.getByRole('option',{name:'Cao',exact:true}).getAttribute('aria-selected'),'true');
  await capture('priority');
  await page.getByRole('option',{name:'Trung bình',exact:true}).click();
  assert.equal(await priority.innerText(),'Trung bình');
  await priority.focus(); await page.keyboard.press('Enter');
  await page.waitForFunction(()=>document.activeElement?.getAttribute('role')==='option');await page.keyboard.press('End');
  await page.waitForFunction(()=>document.activeElement?.textContent==='Thấp');await page.keyboard.press('Enter');
  assert.equal(await priority.innerText(),'Thấp'); assert.equal(await menu().count(),0);
  await priority.click(); await page.keyboard.press('Escape'); assert(await priority.evaluate(el=>el===document.activeElement));
  console.log('PASS: Priority menu has full labels, colors, check mark, keyboard selection and focus return.');
  const category=row().getByRole('combobox',{name:'Hạng mục',exact:true});
  await category.click(); await assertColors(); await page.getByRole('option',{name:'Phát triển',exact:true}).click();
  await assertBadgeColor(category,'#2563eb');
  await row().getByRole('button',{name:'Hoàn thiện giao diện trang chủ',exact:true}).click();
  const detailCategory=details().getByRole('combobox',{name:'Hạng mục',exact:true});
  await detailCategory.click(); await assertColors(); await capture('category');
  await page.getByRole('option',{name:'Nội dung',exact:true}).click();
  await assertBadgeColor(detailCategory,'#facc15');
  await detailCategory.click(); await page.getByRole('option',{name:'Chưa chọn',exact:true}).click();
  assert.equal(await detailCategory.innerText(),'Chưa chọn');
  await detailCategory.click(); await page.getByRole('option',{name:'Phát triển',exact:true}).click();
  await page.reload({waitUntil:'networkidle'});
  assert.equal(await details().getByRole('combobox',{name:'Hạng mục',exact:true}).innerText(),'Phát triển');
  assert.equal(await details().getByRole('combobox',{name:'Ưu tiên công việc',exact:true}).innerText(),'Thấp');
  console.log('PASS: List/detail colors remain distinct; clearing and reload preserve selected values.');
  await details().getByRole('button',{name:'Đóng chi tiết',exact:true}).click();
  await page.locator('.focus-add-button').click();const quick=page.getByRole('form',{name:'Thêm task nhanh'});
  await quick.getByLabel('Tên công việc',{exact:true}).fill('Bản nháp vẫn còn');
  await quick.getByRole('combobox',{name:'Ưu tiên task nhanh',exact:true}).click(); await page.keyboard.press('Escape');
  assert(await quick.isVisible());assert.equal(await quick.getByLabel('Tên công việc',{exact:true}).inputValue(),'Bản nháp vẫn còn');
  await quick.getByRole('button',{name:'Mở biểu mẫu chi tiết',exact:true}).click();
  const dialog=page.getByRole('dialog'); await dialog.getByRole('combobox',{name:'Hạng mục',exact:true}).click();
  assert(await menu().evaluate(el=>!!el.closest('dialog'))); await assertColors();
  await page.keyboard.press('Escape');assert(await dialog.isVisible());
  await dialog.getByRole('combobox',{name:'Ưu tiên',exact:true}).click(); await page.getByRole('option',{name:'Cao',exact:true}).click();
  page.once('dialog',d=>d.accept());await dialog.getByRole('button',{name:'Hủy',exact:true}).click();
  console.log('PASS: Form portals stay inside native dialog; Escape closes only the option menu.');
  for(const viewport of [{width:375,height:900},{width:800,height:500}]) {
    await page.setViewportSize(viewport);
    await page.getByRole('button',{name:'Hoàn thiện giao diện trang chủ',exact:true}).click();
    const mobile=page.getByRole('dialog');await mobile.getByRole('combobox',{name:'Hạng mục',exact:true}).click();
    const box=await menu().boundingBox();assert(box.x>=0&&box.x+box.width<=viewport.width+1&&box.y>=0&&box.y+box.height<=viewport.height+1);
    await page.getByRole('option',{name:'Nội dung',exact:true}).click();
    assert.equal(await mobile.getByRole('combobox',{name:'Hạng mục',exact:true}).innerText(),'Nội dung');
    await mobile.getByRole('button',{name:'Đóng',exact:true}).click();
  }
  assert.deepEqual(errors,[]);console.log('4 selector groups passed; zero JavaScript errors.');
} catch(error) { await capture('failure'); throw error; }
finally { await browser.close(); }
