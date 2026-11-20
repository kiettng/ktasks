'use client';
import { useEffect, useLayoutEffect, useState, useRef } from 'react';
import { ChevronsRight, Maximize2, Minimize2, Trash2, Activity, CalendarDays, Flag, Folder, AlignLeft, SlidersHorizontal, CheckCheck } from 'lucide-react';
import { STATUSES, type Task, type Workspace } from '../lib/model';
import { TaskSelect, PrioritySelect } from './task-select';
import { FieldInput } from './workspace-forms';
import { Subtasks } from './subtasks';
import { ProjectIcon } from './project-icon';
import { solidColor } from '../lib/color-style';
function CommitText({ value, label, multiline = false, title = false, change }: { value: string; label: string; multiline?: boolean; title?: boolean; change: (value: string) => void }) {
  const [draft, setDraft] = useState(value); const cancelBlur = useRef(false);
  const input = useRef<HTMLTextAreaElement>(null);
  useEffect(() => setDraft(value), [value]);
  useLayoutEffect(() => {
    if (!title || !input.current) return;
    const element = input.current;
    const resize = () => { element.style.height = 'auto'; element.style.height = `${element.scrollHeight}px`; };
    resize();
    let previousWidth = element.getBoundingClientRect().width;
    const observer = new ResizeObserver(() => { const width = element.getBoundingClientRect().width; if (width !== previousWidth) { previousWidth = width; resize(); } }); observer.observe(element);
    return () => observer.disconnect();
  }, [draft, title]);
  return <textarea ref={input} aria-label={label} className={title ? 'detail-title-input' : 'detail-notes'} rows={title ? 1 : 4} maxLength={title ? 300 : 10000} value={draft} placeholder={title ? 'Tên công việc' : 'Thêm ghi chú…'} onChange={e => setDraft(e.target.value)} onBlur={() => { if (cancelBlur.current) { cancelBlur.current = false; return; } if (title && !draft.trim()) setDraft(value); else if (draft !== value) change(title ? draft.trim() : draft); }} onKeyDown={e => { if (e.key === 'Escape') { cancelBlur.current = true; setDraft(value); e.currentTarget.blur(); } if (!multiline && e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); e.currentTarget.blur(); } }} />;
}
export function TaskDetails({ task, data, update, remove, close, expanded = false, toggleSize }: { task: Task; data: Workspace; update: (patch: Partial<Task>) => void; remove: () => void; close: () => void; expanded?: boolean; toggleSize?: () => void }) {
  const project = data.projects.find(p => p.id === task.projectId)!;
  return <div className="details-content">
    <div className="details-top">
      <div className="details-window-controls">
        <button className="icon-button" aria-label="Đóng chi tiết" title="Đóng chi tiết" onClick={close}><ChevronsRight size={19} aria-hidden="true" /></button>
        {toggleSize && <button className="icon-button" aria-label={expanded ? 'Thu gọn chi tiết' : 'Mở rộng chi tiết'} title={expanded ? 'Thu gọn chi tiết' : 'Mở rộng chi tiết'} aria-expanded={expanded} onClick={toggleSize}>{expanded ? <Minimize2 size={16} aria-hidden="true" /> : <Maximize2 size={16} aria-hidden="true" />}</button>}
      </div>
      <span className="details-save-state"><CheckCheck size={14} aria-hidden="true" />Tự động lưu</span>
      <button className="icon-button danger" aria-label="Xóa công việc" title="Xóa công việc" onClick={() => { if (window.confirm('Xóa công việc này và các công việc con?')) remove(); }}><Trash2 size={16} aria-hidden="true" /></button>
    </div>
    <div className="detail-document">
      <div className="detail-document-icon"><ProjectIcon name={project.icon} color={project.color} size={34} /></div>
      <CommitText key={task.id + ':title'} value={task.title} label="Tên công việc" title change={title => update({ title })} />
      <div className="detail-properties">
        <label><span><CalendarDays size={17} aria-hidden="true" />Hạn hoàn thành</span><input aria-label="Hạn hoàn thành công việc" type="date" value={task.due} onChange={e => update({ due: e.target.value })} /></label>
        <label><span><Folder size={17} aria-hidden="true" />Dự án</span><TaskSelect label="Dự án công việc" value={task.projectId} choices={data.projects.map(p=>({value:p.id,label:p.name}))} change={projectId=>{if(Object.keys(task.values).length&&!window.confirm('Chuyển dự án sẽ bỏ các giá trị trường tùy chỉnh. Tiếp tục?'))return;update({projectId,values:{}});}}/></label>
        <label><span><Activity size={17} aria-hidden="true" />Trạng thái</span><TaskSelect label="Trạng thái công việc" value={task.status} choices={STATUSES.map(s=>({value:s.id,label:s.label,color:data.statusColors[s.id]}))} change={status=>update({status:status as Task['status']})} dot/></label>
        <label><span><Flag size={17} aria-hidden="true" />Ưu tiên</span><PrioritySelect colors={data.priorityColors} label="Ưu tiên công việc" value={task.priority} change={priority => update({ priority })} /></label>
      </div>
      {!!project.fields.length && <section className="detail-section custom-properties"><div className="detail-section-title"><SlidersHorizontal size={18} /><h3>Trường tùy chỉnh</h3></div>{project.fields.map(f => <label className="field" key={f.id}><span>{f.name}</span><FieldInput field={f} value={task.values[f.id]} change={value => update({ values: { ...task.values, [f.id]: value } })} /></label>)}</section>}
      <section className="detail-section"><div className="detail-section-title"><AlignLeft size={18} /><h3>Ghi chú</h3></div><CommitText key={task.id + ':notes'} value={task.description} label="Ghi chú công việc" multiline change={description => update({ description })} /></section>
      <Subtasks key={task.id} items={task.subtasks ?? []} change={subtasks => update({ subtasks })} />
    </div>
  </div>;
}
