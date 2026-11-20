import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeColumnPreferences, columnWidth, columnStorageKey } from '../lib/column-preferences.ts';
test('corrupt column preferences cannot hide task names or introduce invalid widths', () => {
  assert.deepEqual(normalizeColumnPreferences(null),{widths:{},hidden:[]});
  const result=normalizeColumnPreferences({widths:{name:500,status:-2,due:Infinity,priority:'180','field:one':200},hidden:['name','due','due',42,'__proto__','field:one']});
  assert.deepEqual(result,{widths:{name:500,'field:one':200},hidden:['due','field:one']});
});
test('column widths are bounded and project preference keys cannot collide', () => {
  const column={id:'name',label:'Tên',width:460,min:260,max:1400};
  assert.equal(columnWidth(column,{widths:{name:1},hidden:[]}),260);
  assert.equal(columnWidth(column,{widths:{name:2000},hidden:[]}),1400);
  assert.equal(columnWidth(column,{widths:{},hidden:[]}),460);
  assert.notEqual(columnStorageKey('project:website'),columnStorageKey('project:learning'));
  assert.notEqual(columnStorageKey('scope:all'),columnStorageKey('project:all'));
});
