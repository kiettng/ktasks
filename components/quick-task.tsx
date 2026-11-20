'use client';
import { useState } from 'react';
import { Plus, ArrowUpRight, X } from 'lucide-react';
import { STATUSES, uid, type Workspace, type Project, type Task, type Status, type Value } from '../lib/model';
import { PrioritySelect } from './task-select';
import { FieldInput } from './workspace-forms';
import { solidColor } from '../lib/color-style';

export function QuickTask({ data, project, initialStatus, initial, save, close, advanced }: { data: Workspace; project?: Project; initialStatus: Status; initial?: Partial<Task>; save: (task: Task) => void; close: () => void; advanced: (task: Task) => void }) {
  const [title, setTitle] = useState('');
  const [projectId, setProjectId] = useState(initial?.projectId ?? project?.id ?? data.projects[0]?.id ?? '');
  const [status, setStatus] = useState(initialStatus);
  const [priority, setPriority] = useState<Task['priority']>(initial?.priority ?? 'medium');
  const [due, setDue] = useState(initial?.due ?? '');
  const [values, setValues] = useState<Record<string, Value>>(initial?.values ?? {});
  const selectedProject = data.projects.find(p => p.id === projectId);
  const draft = (): Task => ({ id: uid(), projectId, title: title.trim(), status, priority, due, values, description: '', createdAt: new Date().toISOString() });
  return <form className="quick-task-form" aria-label="Thêm task nhanh" onSubmit={e => { e.preventDefault(); if (!title.trim() || !selectedProject) return; save(draft()); }} onKeyDown={e => { if (e.key === 'Escape') { e.preventDefault(); close(); } }}>
    <div className="quick-task-heading"><span><Plus size={16} />Thêm task ngay tại danh sách</span><button type="button" className="icon-button tiny" aria-label="Đóng thêm task nhanh" onClick={close}><X size={16} /></button></div>
    <label className="quick-title"><span>Tên công việc</span><input autoFocus required maxLength={300} placeholder="Bạn cần làm gì?" value={title} onChange={e => setTitle(e.target.value)} /></label>
    <div className="quick-task-properties">
      {!project && <label><span>Dự án</span><select aria-label="Dự án task nhanh" value={projectId} onChange={e => { setProjectId(e.target.value); setValues({}); }}>{data.projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>}
      <label><span>Trạng thái</span><select aria-label="Trạng thái task nhanh" style={solidColor(data.statusColors[status])} value={status} onChange={e => setStatus(e.target.value as Status)}>{STATUSES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}</select></label>
      <label><span>Ưu tiên</span><PrioritySelect colors={data.priorityColors} label="Ưu tiên task nhanh" value={priority} change={setPriority} /></label>
      <label><span>Hạn hoàn thành</span><input type="date" aria-label="Hạn task nhanh" value={due} onChange={e => setDue(e.target.value)} /></label>
      {selectedProject?.fields.map(field => <label key={field.id}><span>{field.name}</span><FieldInput field={field} value={values[field.id]} change={value => setValues(v => ({ ...v, [field.id]: value }))} /></label>)}
    </div>
    <div className="quick-task-footer"><button className="quick-advanced" type="button" onClick={() => advanced(draft())}>Mở biểu mẫu chi tiết<ArrowUpRight size={13} /></button><span className="quick-task-hint">Enter để thêm · Esc để hủy</span><button type="button" className="button secondary" onClick={close}>Hủy</button><button type="submit" className="button primary" disabled={!title.trim() || !selectedProject}><Plus size={14} />Thêm task</button></div>
  </form>;
}
