'use client';
import { useState } from 'react';
import { Plus, Trash2, ArrowUp, ArrowDown, PaintBucket } from 'lucide-react';
import { STATUSES, PRIORITIES, uid, type Project, type RowRule, type RowOperator } from '../lib/model';
import { rowFields, rowOperators, initialRowValue } from '../lib/row-formatting';
import { Modal } from './workspace-forms';
import { TaskSelect } from './task-select';
import { ColorPicker } from './color-picker';

export function RowFormattingForm({project,close,save}:{project:Project;close:()=>void;save:(rules:RowRule[])=>void}) {
  const [rules,setRules]=useState<RowRule[]>(()=>structuredClone(project.rowRules??[]));
  const [error,setError]=useState('');
  const fields=rowFields(project);
  const patch=(id:string,change:Partial<RowRule>)=>setRules(current=>current.map(rule=>rule.id===id?{...rule,...change}:rule));
  function move(index:number,offset:number) { setRules(current=>{const next=[...current];[next[index],next[index+offset]]=[next[index+offset],next[index]];return next;}); }
  function requestClose() { if(JSON.stringify(rules)===JSON.stringify(project.rowRules??[])||window.confirm('Bỏ các thay đổi định dạng hàng chưa lưu?'))close(); }
  function add() { const field=fields.find(f=>f.type==='checkbox')??fields.find(f=>f.id==='priority')!;setRules(current=>[...current,{id:uid(),field:field.id,operator:'eq',value:initialRowValue(field.type,field.options),color:'#7c3aed',enabled:true}]); }
  function submit() {
    for(const rule of rules){const field=fields.find(f=>f.id===rule.field);if(!field){setError('Cột điều kiện không còn tồn tại. Hãy chọn lại.');return;}if(!['empty','notEmpty'].includes(rule.operator)){if(field.type==='number'&&(!rule.value.trim()||!Number.isFinite(Number(rule.value)))){setError('Giá trị điều kiện số phải là một số hợp lệ.');return;}if(field.type==='date'&&(!/^\d{4}-\d{2}-\d{2}$/.test(rule.value)||Number.isNaN(Date.parse(rule.value)))){setError('Hãy chọn ngày hợp lệ cho điều kiện.');return;}}}
    save(rules.map(rule=>({...rule,value:['empty','notEmpty'].includes(rule.operator)?'':rule.value})));
  }
  return <Modal title="Định dạng màu hàng" close={requestClose} wide><form className="row-rules-form" onSubmit={e=>{e.preventDefault();submit();}}>
    <div className="form-body"><div className="row-rules-intro"><PaintBucket size={24}/><div><strong>{project.name}</strong><p>Nền hàng đổi theo điều kiện. Quy tắc khớp đầu tiên được ưu tiên; dùng màu nền nhạt để dễ đọc.</p></div></div>
      {rules.map((rule,index)=>{const field=fields.find(f=>f.id===rule.field)!;const needsValue=!['empty','notEmpty'].includes(rule.operator);const options=field?.id==='status'?STATUSES.map(s=>({value:s.id,label:s.label})):field?.id==='priority'?PRIORITIES.map(p=>({value:p.id,label:p.label})):field?.type==='checkbox'?[{value:'true',label:'Đã tick'},{value:'false',label:'Chưa tick'}]:field?.options.map(option=>({value:option,label:option}))??[];
        return <section className="row-rule-card" key={rule.id} aria-label={`Quy tắc màu hàng ${index+1}`}><header><label><input type="checkbox" aria-label={`Bật quy tắc ${index+1}`} checked={rule.enabled} onChange={e=>patch(rule.id,{enabled:e.target.checked})}/><strong>Quy tắc {index+1}</strong></label><div><button type="button" className="icon-button tiny" aria-label={`Đưa quy tắc ${index+1} lên`} disabled={index===0} onClick={()=>move(index,-1)}><ArrowUp size={14}/></button><button type="button" className="icon-button tiny" aria-label={`Đưa quy tắc ${index+1} xuống`} disabled={index===rules.length-1} onClick={()=>move(index,1)}><ArrowDown size={14}/></button><button type="button" className="icon-button tiny" aria-label={`Xóa quy tắc ${index+1}`} onClick={()=>setRules(current=>current.filter(r=>r.id!==rule.id))}><Trash2 size={14}/></button></div></header>
          <div className="row-rule-controls"><label><span>Khi cột</span><TaskSelect label={`Cột điều kiện ${index+1}`} value={rule.field} choices={fields.map(f=>({value:f.id,label:f.name}))} change={id=>{const next=fields.find(f=>f.id===id)!;patch(rule.id,{field:id,operator:'eq',value:initialRowValue(next.type,next.options)});}} control/></label>
          <label><span>Điều kiện</span><TaskSelect label={`Điều kiện dòng ${index+1}`} value={rule.operator} choices={rowOperators(field?.type??'text')} change={operator=>patch(rule.id,{operator:operator as RowOperator,value:needsValue?rule.value:initialRowValue(field?.type??'text',field?.options??[])})} control/></label>
          {needsValue&&<label><span>Giá trị</span>{options.length?<TaskSelect label={`Giá trị dòng ${index+1}`} value={rule.value} choices={options} change={value=>patch(rule.id,{value})} control/>:<input aria-label={`Giá trị dòng ${index+1}`} type={field?.type==='number'?'number':field?.type==='date'?'date':'text'} step="any" maxLength={1000} value={rule.value} onChange={e=>patch(rule.id,{value:e.target.value})}/>}</label>}
          <div className="row-rule-color"><span>Màu hàng</span><ColorPicker label={`Màu hàng ${index+1}`} value={rule.color} change={color=>patch(rule.id,{color})}/></div></div>
        </section>;})}
      {!rules.length&&<div className="row-rules-empty"><PaintBucket size={30}/><h3>Đánh dấu công việc quan trọng bằng màu</h3><p>Ví dụ: PMIS đã tick → nền hàng màu tím.</p></div>}
      <button type="button" className="button secondary" disabled={rules.length>=50} onClick={add}><Plus size={16}/>Thêm quy tắc hàng</button>
      {error&&<p className="error-text" role="alert">{error}</p>}<p className="helper">Áp dụng cho task và các công việc con bên dưới. Cấu hình được lưu cùng dự án trong bản sao lưu.</p>
    </div><footer className="form-footer"><button type="button" className="button secondary push" onClick={requestClose}>Hủy</button><button type="submit" className="button primary">Lưu định dạng</button></footer>
  </form></Modal>;
}
