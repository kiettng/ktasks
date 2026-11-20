import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorkspace, parseWorkspace } from '../lib/model.ts';
import { rowColor, rowRuleMatches, pastelColor } from '../lib/row-formatting.ts';
import { normalizeColumnPreferences } from '../lib/column-preferences.ts';
function sample() {
  const data=createWorkspace(),project=data.projects[0],task=data.tasks[0];
  project.fields.push({id:'pmis',name:'PMIS',type:'checkbox',options:[],rules:[]},{id:'hours',name:'Giờ',type:'number',options:[],rules:[]},{id:'note',name:'Nội dung',type:'text',options:[],rules:[]});
  const rule={id:'r1',field:'field:pmis',operator:'eq',value:'true',color:'#7c3aed',enabled:true};
  return {data,project,task,rule};
}
test('old backups stay valid; project notes and row rules survive a JSON backup round-trip',()=>{
  const {data,project,rule}=sample();assert(!parseWorkspace(data).projects[0].docs);
  project.docs=[{id:'d1',title:'Họp dự án',content:'Dòng 1\nDòng 2',createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()}];project.rowRules=[rule];
  assert.deepEqual(parseWorkspace(JSON.parse(JSON.stringify(data))).projects[0],project);
});
test('invalid docs and unsafe or dangling row rules cannot replace workspace data',()=>{
  const {data,project,rule}=sample();
  project.docs=[{id:'d1',title:'A',content:'B',createdAt:'not-a-date',updatedAt:new Date().toISOString()}];assert.throws(()=>parseWorkspace(data));delete project.docs;
  for(const patch of [{field:'field:missing'},{color:'purple'},{operator:'eval'},{value:'yes'},{enabled:'true'}]){project.rowRules=[{...rule,...patch}];assert.throws(()=>parseWorkspace(data));}
  project.rowRules=[rule,{...rule}];assert.throws(()=>parseWorkspace(data));
});
test('checkbox formatting follows the tick and first enabled matching rule wins',()=>{
  const {project,task,rule}=sample();const fallback={...rule,id:'r2',field:'priority',value:'high',color:'#2563eb'};project.rowRules=[rule,fallback];
  assert.equal(rowColor(task,project),'#2563eb');task.values.pmis=true;assert.equal(rowColor(task,project),'#7c3aed');
  rule.enabled=false;assert.equal(rowColor(task,project),'#2563eb');rule.enabled=true;project.rowRules.reverse();assert.equal(rowColor(task,project),'#2563eb');
  assert.equal(rowRuleMatches({...task,values:{}},project,{...rule,value:'false'}),true);
});
test('numeric false/zero, text contains, dates and empty fields have correct condition semantics',()=>{
  const {project,task,rule}=sample();task.values.hours=0;task.values.note='Kế hoạch PMIS';task.due='2026-11-14';
  assert(rowRuleMatches(task,project,{...rule,field:'field:hours',operator:'eq',value:'0'}));
  assert(rowRuleMatches(task,project,{...rule,field:'field:hours',operator:'lt',value:'10'}));
  assert(!rowRuleMatches({...task,values:{}},project,{...rule,field:'field:hours',operator:'eq',value:'0'}));
  assert(rowRuleMatches(task,project,{...rule,field:'field:note',operator:'contains',value:'pmis'}));
  assert(rowRuleMatches(task,project,{...rule,field:'due',operator:'gt',value:'2026-11-01'}));
  assert(rowRuleMatches(task,project,{...rule,field:'field:pmis',operator:'empty',value:''}));
});
test('word wrap preferences validate IDs without changing older preference objects',()=>{
  assert.deepEqual(normalizeColumnPreferences({wrapped:['name','field:note','name',12,'oops']}),{widths:{},hidden:[],wrapped:['name','field:note']});
  assert.deepEqual(normalizeColumnPreferences({}),{widths:{},hidden:[]});assert.equal(pastelColor('#7c3aed'),'#eee5fd');
});
