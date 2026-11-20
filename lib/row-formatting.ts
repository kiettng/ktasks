import { STATUSES, PRIORITIES, localDate, type Project, type RowRule, type RowOperator, type Task, type Value } from './model.ts';
export function rowFields(project: Project) {
  return [{id:'name',name:'Tên công việc',type:'text',options:[] as string[]}, {id:'status',name:'Trạng thái',type:'select',options:STATUSES.map(s=>s.id)}, {id:'priority',name:'Ưu tiên',type:'select',options:PRIORITIES.map(p=>p.id)}, {id:'due',name:'Hạn hoàn thành',type:'date',options:[] as string[]}, ...project.fields.map(f=>({...f,id:'field:'+f.id}))];
}
export function rowOperators(type: string): {value:RowOperator;label:string}[] {
  return [{value:'eq',label:'Bằng'},{value:'neq',label:'Khác'},...(type==='text'?[{value:'contains' as const,label:'Có chứa'}]:[]),...(['number','date'].includes(type)?[{value:'gt' as const,label:type==='date'?'Sau ngày':'Lớn hơn'},{value:'lt' as const,label:type==='date'?'Trước ngày':'Nhỏ hơn'}]:[]),{value:'empty',label:'Để trống'},{value:'notEmpty',label:'Có giá trị'}];
}
export function initialRowValue(type: string, options: string[]) { return type==='checkbox'?'true':type==='number'?'0':type==='date'?localDate():options[0]??''; }
export function rowRuleMatches(task: Task, project: Project, rule: RowRule) {
  if (!rule.enabled) return false;
  const field=rowFields(project).find(f=>f.id===rule.field); if(!field)return false;
  const raw:Value|undefined=rule.field.startsWith('field:')?task.values[rule.field.slice(6)]:rule.field==='name'?task.title:task[rule.field as 'status'|'priority'|'due'];
  const empty=raw===undefined||raw==='';
  if(rule.operator==='empty')return empty;
  if(rule.operator==='notEmpty')return !empty;
  if(empty&&field.type!=='checkbox')return false;
  const value=field.type==='checkbox'?String(raw===true):String(raw);
  if(rule.operator==='eq')return field.type==='number'?Number(value)===Number(rule.value):value===rule.value;
  if(rule.operator==='neq')return field.type==='number'?Number(value)!==Number(rule.value):value!==rule.value;
  if(rule.operator==='contains')return value.toLocaleLowerCase('vi').includes(rule.value.toLocaleLowerCase('vi'));
  if(field.type==='number')return rule.operator==='gt'?Number(value)>Number(rule.value):Number(value)<Number(rule.value);
  return rule.operator==='gt'?value>rule.value:value<rule.value;
}
export function rowColor(task: Task, project: Project) { return project.rowRules?.find(rule=>rowRuleMatches(task,project,rule))?.color; }
export function pastelColor(color: string, amount=.13) {
  const channels=color.slice(1).match(/.{2}/g)!.map(hex=>Math.round(255*(1-amount)+parseInt(hex,16)*amount));
  return '#'+channels.map(channel=>channel.toString(16).padStart(2,'0')).join('');
}
