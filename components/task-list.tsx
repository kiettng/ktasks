'use client';
import { Fragment, useMemo, useState, useLayoutEffect, type ReactNode, type CSSProperties } from 'react';
import { ChevronDown, ChevronRight, Plus, GitBranch, CornerDownRight, Check, X, ListTodo, PencilLine, GripVertical } from 'lucide-react';
import { STATUSES, PRIORITIES, dateLabel, uid, type Task, type Project, type Workspace, type Status, type Field, type Value } from '../lib/model';
import type { TaskGroup } from '../lib/task-view';
import { createPortal } from 'react-dom';
import { rowColor, pastelColor } from '../lib/row-formatting';
import { FieldInput } from './workspace-forms';
import { ProjectIcon } from './project-icon';
import { QuickTask } from './quick-task';
import { solidColor } from '../lib/color-style';
import { PrioritySelect } from './task-select';
import { ColumnControls } from './column-controls';
import { useColumnLayout } from '../hooks/use-column-layout';
import type { ColumnDefinition, TextScale } from '../lib/column-preferences';

interface Props {
  scopeKey: string; textScale: TextScale; setTextScale: (scale: TextScale) => void;
  groupedTasks: TaskGroup[]; quickDefaults?: Partial<Task>; tasks: Task[]; data: Workspace; project?: Project; selectedId: string | null;
  quickStatus: Status | null; saveQuick: (task: Task) => void; closeQuick: () => void; advanced: (task: Task) => void; hideDone: boolean; filtered: boolean;
  open: (task: Task) => void; update: (id: string, patch: Partial<Task>) => void;
  format?:()=>void; create: (group?: TaskGroup) => void; reset: () => void;
  statusBadge: (task: Task, interactive?: boolean) => ReactNode;
  completeButton: (task: Task) => ReactNode; priorityBadge: (task: Task) => ReactNode;
  dueLabel: (task: Task) => ReactNode; customValue: (field: Field, value: Value | undefined) => ReactNode;
}

export function TaskList(props: Props) {
  const { tasks, data, project, selectedId, quickStatus, hideDone, open, update } = props;
  const [collapsed, setCollapsed] = useState<string[]>([]);
  const [groups, setGroups] = useState<string[]>([]);
  const [adding, setAdding] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [editing, setEditing] = useState('');
  const [dragColumn,setDragColumn]=useState('');
  const [toolbarHost,setToolbarHost]=useState<HTMLElement|null>(null);
  useLayoutEffect(()=>setToolbarHost(document.getElementById('list-display-controls')),[]);
  const fields = project?.fields ?? [];
  const columns = useMemo<ColumnDefinition[]>(() => [
    { id: 'name', label: 'Tên công việc', canWrap: true, width: 360, min: 260, max: 1400 },
    { id: 'status', label: 'Trạng thái', width: 124, min: 110, max: 600 },
    { id: 'priority', label: 'Ưu tiên', width: 140, min: 100, max: 500 },
    { id: 'due', label: 'Hạn hoàn thành', width: 140, min: 130, max: 600 },
    ...(!project ? [{ id: 'project', label: 'Dự án', width: 200, min: 140, max: 800 }] : []),
    ...fields.map(f => ({ id: 'field:' + f.id, label: f.name, canWrap: f.type==='text', width: f.type==='checkbox'?84:f.type==='select'?140:180, min: f.type==='checkbox'?64:120, max: 1000 })),
  ], [project?.id, project?.fields]);
  const layout = useColumnLayout(props.scopeKey, columns);
  const columnCount = layout.visible.length;
  const taskColors=new Map(tasks.map(task=>[task.id,rowColor(task,data.projects.find(p=>p.id===task.projectId)!)]));
  const rowStyle=(task:Task)=>{const color=taskColors.get(task.id);return color?{'--row-fill':pastelColor(color),'--row-accent':color} as CSSProperties:undefined;};
  const cellClass=(id:string)=>[layout.preferences.wrapped?.includes(id)?'wrap-column':'',fields.find(f=>'field:'+f.id===id)?.type==='checkbox'?'is-checkbox-cell':''].join(' ');
  function fitColumn(id: string) {
    const column = columns.find(c => c.id === id)!;
    const canvas = document.createElement('canvas'); const context = canvas.getContext('2d'); if (!context) return;
    context.font = (props.textScale === 'large' ? 18 : props.textScale === 'small' ? 14 : 16) + 'px "Segoe UI", Arial';
    let width = context.measureText(column.label).width + 38;
    const values = tasks.flatMap(task => id === 'name' ? [task.title, ...(task.subtasks ?? []).map(child => child.title)] : [id === 'status' ? STATUSES.find(s => s.id === task.status)!.label : id === 'priority' ? PRIORITIES.find(p => p.id === task.priority)!.label : id === 'due' ? dateLabel(task.due) : id === 'project' ? data.projects.find(p => p.id === task.projectId)!.name : String(task.values[id.slice(6)] ?? '—')]);
    for (const value of values) { width = Math.max(width, context.measureText(value).width + (id === 'name' ? 165 : 42)); if (width >= column.max) break; }
    layout.setWidth(id, Math.ceil(width));
  }
  function cell(id: string, task: Task): ReactNode {
    if (id === 'status') return props.statusBadge(task, true);
    if (id === 'priority') return <PrioritySelect colors={data.priorityColors} label={`Ưu tiên: ${task.title}`} value={task.priority} change={priority => update(task.id, { priority })} />;
    if (id === 'due') return editing === task.id + ':due' ? <input autoFocus className="inline-due-editor" type="date" aria-label={`Hạn hoàn thành: ${task.title}`} value={task.due} onChange={e => update(task.id, { due: e.target.value })} onBlur={() => setEditing('')} onKeyDown={e => { if (e.key === 'Enter' || e.key === 'Escape') e.currentTarget.blur(); }} /> : <button className="inline-due-value" aria-label={`Sửa hạn: ${task.title}`} onClick={() => setEditing(task.id + ':due')}>{props.dueLabel(task)}</button>;
    if (id === 'project') { const taskProject = data.projects.find(p => p.id === task.projectId)!; return <span className="hierarchy-project"><ProjectIcon name={taskProject.icon} color={taskProject.color} size={14} />{taskProject.name}</span>; }
    const field = fields.find(f => 'field:' + f.id === id); if (!field) return null;
    if (field.type === 'select' || field.type === 'checkbox') return <FieldInput field={field} value={task.values[field.id]} change={value => update(task.id, { values: { ...task.values, [field.id]: value } })} />;
    return editing === `${task.id}:${field.id}` ? <div className="hierarchy-cell-editor"><FieldInput autoFocus wrap={layout.preferences.wrapped?.includes(id)} field={field} value={task.values[field.id]} change={value => update(task.id, { values: { ...task.values, [field.id]: value } })} /><button className="icon-button tiny" aria-label="Xong" onClick={() => setEditing('')}><Check size={13} /></button></div> : <button className="hierarchy-cell-value" aria-label={`Sửa ${field.name}: ${task.title}`} onClick={() => setEditing(`${task.id}:${field.id}`)}>{props.customValue(field, task.values[field.id])}</button>;
  }
  const parents = tasks.filter(t => t.subtasks?.length);
  const allCollapsed = parents.length > 0 && parents.every(t => collapsed.includes(t.id));
  function toggle(id: string) { setCollapsed(ids => ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id]); }
  function add(task: Task) {
    if (!title.trim() || (task.subtasks?.length ?? 0) >= 500) return;
    update(task.id, { subtasks: [...(task.subtasks ?? []), { id: uid(), title: title.trim(), done: false }] });
    setCollapsed(ids => ids.filter(x => x !== task.id)); setTitle(''); setAdding(null);
  }
  const emptyState = !tasks.length && quickStatus === null ? <div className="empty-state"><span><ListTodo size={28} /></span><h2>{props.filtered ? 'Không có công việc phù hợp' : 'Bắt đầu với một công việc'}</h2><p>{props.filtered ? 'Thử thay đổi từ khóa hoặc bộ lọc.' : 'Tạo công việc, chia thành các bước nhỏ và bắt đầu.'}</p><button className="button primary" onClick={() => props.filtered ? props.reset() : props.create()}>{props.filtered ? 'Xóa bộ lọc' : 'Thêm công việc'}</button></div> : null;
  const controls=<ColumnControls reorder={layout.reorder} format={props.format} wrapped={layout.preferences.wrapped??[]} wrap={layout.wrap} columns={layout.ordered} hidden={layout.preferences.hidden} widths={layout.widths} textScale={props.textScale} setTextScale={props.setTextScale} toggle={layout.toggle} width={layout.setWidth} fit={fitColumn} reset={layout.reset} />;
  return <div className="task-list-shell">
    {toolbarHost?createPortal(controls,toolbarHost):controls}
    {layout.error && <p className="layout-save-error" role="alert">{layout.error}</p>}
    <div ref={layout.scrollRef} className="hierarchy-scroll hierarchy-list" role="tabpanel" aria-label="Danh sách công việc">
    {quickStatus !== null && <QuickTask key={(project?.id ?? 'all') + quickStatus + (props.quickDefaults?.createdAt ?? '')} initial={props.quickDefaults} data={data} project={project} initialStatus={quickStatus} save={props.saveQuick} close={props.closeQuick} advanced={props.advanced} />}
    {emptyState ?? <table ref={layout.tableRef} className={`hierarchy-table ${layout.resizing ? 'is-resizing' : ''}`} style={{ width: layout.totalWidth }}>
      <colgroup>{layout.visible.map(column => <col key={column.id} style={{ width: layout.widths[column.id] }} />)}</colgroup>
      <thead><tr>{layout.visible.map(column => <th scope="col" key={column.id} data-column-id={column.id} className={dragColumn&&dragColumn!==column.id?'column-drop-target':''} onDragOver={e=>{if(dragColumn)e.preventDefault();}} onDrop={e=>{if(!dragColumn)return;e.preventDefault();layout.reorder(dragColumn,column.id);setDragColumn('');}}>
        <button type="button" className="column-drag-handle" draggable aria-label={`Di chuyển cột ${column.label}`} title="Kéo để đổi vị trí · Alt + ←/→ để di chuyển" onDragStart={e=>{setDragColumn(column.id);e.dataTransfer.setData('application/mytask-column',column.id);e.dataTransfer.effectAllowed='move';}} onDragEnd={()=>setDragColumn('')} onKeyDown={e=>{if(e.altKey&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();const index=layout.ordered.findIndex(c=>c.id===column.id);const target=layout.ordered[index+(e.key==='ArrowLeft'?-1:1)];if(target)layout.reorder(column.id,target.id);}}}><GripVertical size={13}/></button>
        {column.id === 'name' ? <div className="name-column-heading"><span>{column.label}</span>{parents.length > 0 && <button className="expand-subtasks" aria-label={allCollapsed ? 'Bung tất cả công việc con' : 'Thu tất cả công việc con'} onClick={() => setCollapsed(allCollapsed ? [] : parents.map(t => t.id))}><GitBranch size={13} aria-hidden="true" />{allCollapsed ? 'Bung' : 'Đang bung'}</button>}</div> : <span>{column.label}</span>}
        <button type="button" className="column-resizer" role="separator" aria-orientation="vertical" aria-label={`Đổi độ rộng cột ${column.label}`} aria-valuemin={column.min} aria-valuemax={column.max} aria-valuenow={layout.widths[column.id]} title="Kéo để đổi độ rộng · Nhấp đúp để vừa nội dung · Phím ← → để chỉnh" onPointerDown={e => layout.start(column.id,e)} onPointerMove={layout.move} onPointerUp={e => layout.finish(e)} onPointerCancel={e => layout.finish(e,true)} onDoubleClick={() => fitColumn(column.id)} onKeyDown={e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); layout.setWidth(column.id, layout.widths[column.id] + (e.key === 'ArrowLeft' ? -1 : 1) * (e.shiftKey ? 50 : 10)); } else if (e.key === 'Enter') { e.preventDefault(); fitColumn(column.id); } else if (e.key === 'Home') { e.preventDefault(); layout.setWidth(column.id,column.width); } }} />
      </th>)}</tr></thead>
      {props.groupedTasks.map(group => {
        const grouped = group.tasks;
        if (!grouped.length) return null;
        return <tbody className="hierarchy-group" data-group-value={String(group.value??'')} key={group.id}>
          <tr className="hierarchy-group-heading"><td colSpan={columnCount}><div>
            <button className="hierarchy-group-toggle" aria-expanded={!groups.includes(group.id)} onClick={() => setGroups(ids => ids.includes(group.id) ? ids.filter(id => id !== group.id) : [...ids, group.id])}>{groups.includes(group.id) ? <ChevronRight size={15} /> : <ChevronDown size={15} />}<span className="group-status-label" style={solidColor(group.color)}><i style={{ background: group.color }} />{group.label}</span><span className="group-task-count">{grouped.length}</span></button>
            <button className="icon-button tiny group-create" aria-label={`Thêm công việc ${group.label}`} title="Thêm công việc" onClick={() => props.create(group)}><Plus size={15} /></button>
          </div></td></tr>
          {!groups.includes(group.id) && grouped.map(task => {
            const children = task.subtasks ?? [];
            return <Fragment key={task.id}>
              <tr className={`hierarchy-task-row ${selectedId === task.id ? 'is-selected' : ''} ${taskColors.get(task.id)?'has-row-format':''}`} style={rowStyle(task)} data-task-id={task.id}>
                {layout.visible.map(column => <td key={column.id} data-column-id={column.id} className={cellClass(column.id)}>{column.id === 'name' ? <div className="hierarchy-task-name">
                  {children.length ? <button className="child-disclosure" aria-label={`${collapsed.includes(task.id) ? 'Bung' : 'Thu'} công việc con: ${task.title}`} aria-expanded={!collapsed.includes(task.id)} aria-controls={`children-${task.id}`} onClick={() => toggle(task.id)}>{collapsed.includes(task.id) ? <ChevronRight size={13} /> : <ChevronDown size={13} />}</button> : <span className="child-disclosure-spacer" />}
                  {props.completeButton(task)}
                  {editing === task.id + ':title' ? <input className="inline-task-title-editor" autoFocus aria-label={`Sửa tên: ${task.title}`} defaultValue={task.title} maxLength={300} onBlur={e => { const title = e.target.value.trim(); if (title && title !== task.title) update(task.id, { title }); setEditing(''); }} onKeyDown={e => { if (e.key === 'Escape') { e.currentTarget.value = task.title; e.currentTarget.blur(); } if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); e.currentTarget.blur(); } }} /> : <><button className={`hierarchy-task-title ${task.status === 'done' ? 'is-done' : ''}`} title={task.title} onClick={() => open(task)}>{task.title}</button><button className="icon-button tiny inline-edit-title" aria-label={`Sửa tên: ${task.title}`} title="Sửa tên ngay tại danh sách" onClick={() => setEditing(task.id + ':title')}><PencilLine size={13} /></button></>}
                  {children.length > 0 && <span className="inline-child-count" title={`${children.filter(c => c.done).length}/${children.length} công việc con đã hoàn thành`}><GitBranch size={13} />{children.length}</span>}
                  <button className="icon-button tiny inline-add-child" aria-label={`Thêm công việc con: ${task.title}`} title="Thêm công việc con" disabled={children.length >= 500} onClick={() => { setAdding(task.id); setTitle(''); }}><Plus size={14} /></button>
                </div> : cell(column.id,task)}</td>)}

              </tr>
              {!collapsed.includes(task.id) && children.filter(child => !hideDone || !child.done).map((child, index) => <tr className={`hierarchy-child-row ${child.done ? 'is-done' : ''} ${taskColors.get(task.id)?'has-row-format':''}`} style={rowStyle(task)} key={child.id} data-parent-task={task.id} id={index === 0 ? `children-${task.id}` : undefined}>
                {layout.visible.map(column => <td key={column.id} data-column-id={column.id} className={cellClass(column.id)}>{column.id === 'name' ? <div className="hierarchy-child-name"><CornerDownRight size={14} className="child-connector" aria-hidden="true" /><input type="checkbox" aria-label={`Hoàn thành công việc con: ${child.title}`} checked={child.done} onChange={e => update(task.id, { subtasks: children.map(c => c.id === child.id ? { ...c, done: e.target.checked } : c) })} /><input className="inline-child-title" aria-label={`Sửa công việc con: ${child.title}`} title={child.title} key={child.id + child.title} defaultValue={child.title} maxLength={300} onBlur={e => { const next = e.target.value.trim() || child.title; e.target.value = next; if (next !== child.title) update(task.id, { subtasks: children.map(c => c.id === child.id ? { ...c, title: next } : c) }); }} onKeyDown={e => { if (e.key === 'Escape') { e.currentTarget.value = child.title; e.currentTarget.blur(); } if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); e.currentTarget.blur(); } }} /></div> : column.id === 'status' ? <span className={`child-state ${child.done ? 'is-complete' : ''}`}>{child.done ? 'Đã xong' : 'Chưa xong'}</span> : <span className="cell-empty">—</span>}</td>)}

              </tr>)}
              {adding === task.id && <tr className="hierarchy-add-child"><td colSpan={columnCount}><div><CornerDownRight size={15} aria-hidden="true" /><input autoFocus maxLength={300} aria-label={`Tên công việc con mới: ${task.title}`} placeholder="Tên công việc con · Enter để thêm" value={title} onChange={e => setTitle(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); add(task); } if (e.key === 'Escape') setAdding(null); }} /><button className="inline-child-save" disabled={!title.trim()} onClick={() => add(task)}>Thêm</button><button className="icon-button tiny" aria-label="Hủy thêm công việc con" onClick={() => setAdding(null)}><X size={14} /></button></div></td></tr>}
            </Fragment>;
          })}
          {!groups.includes(group.id) && <tr className="hierarchy-group-add"><td colSpan={columnCount}><button onClick={() => props.create(group)}><Plus size={14} />Thêm công việc</button></td></tr>}
        </tbody>;
      })}
    </table>}
    </div>
  </div>;
}
