/** Choose through the actual UI, including older native controls in packaged QA. */
export async function selectChoice(page, control, value) {
  if (await control.evaluate(element => element.tagName === 'SELECT')) return control.selectOption(value);
  const label = value === 'doing' ? 'Đang làm' : value === 'inbox' ? 'Tiếp nhận' : value === 'done' ? 'Hoàn thành' : value === 'small' ? 'Nhỏ · 14px' : value === 'medium' && await control.getAttribute('aria-label') === 'Cỡ chữ giao diện' ? 'Vừa · 16px' : value === 'large' ? 'Lớn · 18px' : value === 'high' ? 'Cao' : value === 'medium' ? 'Trung bình' : value === 'low' ? 'Thấp' : value || 'Chưa chọn';
  await control.click();
  await page.getByRole('option', { name: label, exact: true }).click();
  await page.getByRole('listbox').waitFor({ state: 'hidden' });
  // Real WebView2 runs the normal 160ms color transition; browser suites reduce motion.
  await control.evaluate(async element => {
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    await Promise.all(element.getAnimations().map(animation => animation.finished.catch(() => {})));
  });
}

export async function choiceValue(control) { return await control.evaluate(element => element.tagName === 'SELECT' ? element.value : element.getAttribute('data-value')); }

export async function assertBadgeColor(control, hex) {
  const actual=await control.evaluate(element=>{const style=getComputedStyle(element);return {base:style.getPropertyValue('--badge-fill').trim().toLowerCase(),soft:style.getPropertyValue('--badge-soft').trim(),ink:style.getPropertyValue('--badge-soft-ink').trim(),bg:style.backgroundColor,fg:style.color};});
  const rgb=value=>'rgb('+value.slice(1).match(/.{2}/g).map(x=>parseInt(x,16)).join(', ')+')';
  if(actual.base!==hex.toLowerCase()||actual.bg!==rgb(actual.soft)||actual.fg!==rgb(actual.ink))throw Error('Badge color mismatch: '+JSON.stringify(actual));
}
