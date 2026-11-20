import test from 'node:test';
import assert from 'node:assert/strict';
import { solidColor } from '../lib/color-style.ts';

function luminance(hex) {
  const rgb = hex.match(/[0-9a-f]{2}/gi).map(v => parseInt(v, 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
  return rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722;
}
test('solid user-selected badge colors retain at least 4.5:1 text contrast', () => {
  for (let r=0;r<256;r+=17) for (let g=0;g<256;g+=17) for (let b=0;b<256;b+=17) {
    const color='#'+[r,g,b].map(v=>v.toString(16).padStart(2,'0')).join('');
    const style=solidColor(color); const a=luminance(color);const c=luminance(style.color);
    assert((Math.max(a,c)+.05)/(Math.min(a,c)+.05)>=4.5, color);
    assert.equal(style.backgroundColor,color);
    assert((luminance(style['--badge-soft'])+.05)/(luminance(style['--badge-soft-ink'])+.05)>=4.5,color+' soft badge');
  }
});
