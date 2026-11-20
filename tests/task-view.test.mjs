import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorkspace, parseWorkspace, priorityColor } from '../lib/model.ts';
import { sortTasks, taskGroups, groupPatch, normalizeViewSettings, viewStorageKey } from '../lib/task-view.ts';
import { orderedColumns, moveColumn, normalizeColumnPreferences } from '../lib/column-preferences.ts';

test('dynamic sorting is numeric, stable, supports both directions and keeps missing values last',()=>{
  const data=createWorkspace(), base=data.tasks[0];
  const tasks=[{...base,id:'a',values:{hours:0}},{...base,id:'b',values:{hours:10}},{...base,id:'c',values:{}},{...base,id:'d',values:{hours:2}}];
  assert.deepEqual(sortTasks(tasks,'field:hours','asc',data).map(t=>t.id),['a','d','b','c']);
  assert.deepEqual(sortTasks(tasks,'field:hours','desc',data).map(t=>t.id),['b','d','a','c']);
  assert.equal(tasks[0].id,'a');
  assert.equal(sortTasks(data.tasks,'priority','asc',data)[0].priority,'high');
  assert.equal(sortTasks(data.tasks,'priority','desc',data)[0].priority,'low');
  assert.equal(sortTasks(data.tasks,'created','desc',data)[0].id,'sample-0');
});
test('groups retain empty dropdown choices, distinguish false/zero and carry configured colors',()=>{
  const data=createWorkspace(), project=data.projects[0];project.fields.push({id:'approved',name:'Duyệt',type:'checkbox',options:[],rules:[]},{id:'hours',name:'Giờ',type:'number',options:[],rules:[]});
  data.tasks[0].values.approved=false;data.tasks[0].values.hours=0;
  const checkbox=taskGroups(data.tasks.filter(t=>t.projectId===project.id),data,'field:approved',project);
  assert(checkbox.find(g=>g.value===false).tasks.some(t=>t.id==='sample-0'));assert(checkbox.find(g=>g.value===undefined).tasks.length>0);
  assert.equal(taskGroups(data.tasks,data,'field:hours',project).find(g=>g.value===0).label,'0');
  const category=taskGroups([],data,'field:category',project);assert.equal(category.length,4);assert.equal(category[0].color,project.fields[0].rules[0].color);
  data.priorityColors={high:'#db2777',medium:'#0d9488',low:'#64748b'};
  assert.equal(taskGroups(data.tasks,data,'priority',project)[0].color,'#db2777');assert.equal(priorityColor(data,'high'),'#db2777');
});
test('moving groups patches only the grouped field and project changes retain compatible data',()=>{
  const data=createWorkspace(),task=data.tasks[0],project=data.projects[0];
  assert.deepEqual(groupPatch(task,'priority','low',data,project),{priority:'low'});
  assert.deepEqual(groupPatch(task,'field:category','Nội dung',data,project),{values:{category:'Nội dung'}});
  assert.deepEqual(groupPatch(task,'field:category',undefined,data,project),{values:{}});
  assert.deepEqual(groupPatch(task,'project','learning',data,project),{projectId:'learning',values:{}});
  const next={...data,tasks:data.tasks.map(t=>t.id===task.id?{...t,...groupPatch(task,'project','learning',data,project)}:t)};parseWorkspace(next);
});
test('old backups remain readable and priority color configuration survives backup validation',()=>{
  const data=createWorkspace();assert.equal(priorityColor(parseWorkspace(data),'high'),'#b7493d');
  data.priorityColors={high:'#db2777',medium:'#0d9488',low:'#64748b'};assert.deepEqual(parseWorkspace(data).priorityColors,data.priorityColors);
  assert.throws(()=>parseWorkspace({...data,priorityColors:{high:'red'}}));
});
test('column order appends new fields, rejects duplicates and permits moving the name column',()=>{
  const columns=['name','status','priority','field:new'].map(id=>({id,label:id,width:100,min:60,max:500}));
  assert.deepEqual(orderedColumns(columns,['priority','name','priority','unknown']).map(c=>c.id),['priority','name','status','field:new']);
  assert.deepEqual(moveColumn(['name','status','priority'],'name','priority'),['status','priority','name']);
  assert.deepEqual(normalizeColumnPreferences({order:['name','name',12,'field:new']}),{widths:{},hidden:[],order:['name','field:new']});
});
test('view settings validate corrupt input and use separate scope keys',()=>{
  assert.deepEqual(normalizeViewSettings({sort:12,direction:'random',group:'oops'}),{sort:'due',direction:'asc',group:'status'});
  assert.notEqual(viewStorageKey('project:a'),viewStorageKey('scope:a'));
});
