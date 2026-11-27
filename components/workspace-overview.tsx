'use client';
import { ArrowUpRight, CalendarDays, Check, FileText, Plus } from 'lucide-react';
import { STATUSES, dateLabel, isOverdue, type Project, type ProjectDoc, type Task, type Workspace } from '../lib/model';
import { solidColor } from '../lib/color-style';
import { ProjectIcon } from './project-icon';

interface Props {
  data: Workspace; project?: Project; today: string;
  open: (task: Task) => void; update: (id: string, patch: Partial<Task>) => void;
  navigate: (scope: string) => void; docs: (projectId?: string, docId?: string) => void; create: () => void;
}
export function WorkspaceOverview({ data, project, today, open, update, navigate, docs, create }: Props) {
  const tasks = project ? data.tasks.filter(task => task.projectId === project.id) : data.tasks;
  const groups = [
    { label: 'HÔM NAY', id: 'today', items: tasks.filter(task => task.due === today && task.status !== 'done') },
    { label: 'QUÁ HẠN', id: 'overdue', items: tasks.filter(task => isOverdue(task, today)).sort((a,b)=>a.due.localeCompare(b.due)) },
  ];
  const notes = (project ? [project] : data.projects).flatMap(owner => (owner.docs ?? []).filter(doc=>doc.content.trim() || doc.title !== 'Tổng quan').map(doc=>({owner,doc}))).sort((a,b)=>b.doc.updatedAt.localeCompare(a.doc.updatedAt)).slice(0,3);
  function row(task: Task) {
    const owner = data.projects.find(value=>value.id===task.projectId)!;
    return <div className="overview-task-family" key={task.id}>
      <div className="overview-task-row"><button className={`complete-button ${task.status==='done'?'checked':''}`} aria-label={`Hoàn thành: ${task.title}`} onClick={()=>update(task.id,{status:'done'})}/><button className="overview-task-title" onClick={()=>open(task)}>{task.title}</button><span className="overview-project-label" style={solidColor(owner.color)}>{owner.name}</span><span className="status-badge" style={solidColor(data.statusColors[task.status])}>{STATUSES.find(status=>status.id===task.status)?.label}</span><span className={`due-label ${isOverdue(task,today)?'overdue':''}`}><CalendarDays size={15}/>{task.due===today?'Hôm nay':dateLabel(task.due)}</span></div>
      {(task.subtasks??[]).map(child=><div className="overview-task-row overview-child" key={child.id}><button className={`complete-button ${child.done?'checked':''}`} aria-label={`${child.done?'Mở lại':'Hoàn thành'} công việc con: ${child.title}`} onClick={()=>update(task.id,{subtasks:task.subtasks!.map(value=>value.id===child.id?{...value,done:!value.done}:value)})}>{child.done&&<Check size={12}/>}</button><button className={child.done?'overview-task-title completed-title':'overview-task-title'} onClick={()=>open(task)}>{child.title}</button><span className="overview-project-label" style={solidColor(owner.color)}>{owner.name}</span><span className="overview-child-caption">Công việc con</span></div>)}
    </div>;
  }
  return <div className="precise-overview"><section className="overview-focus panel"><header><h2>Việc cần tập trung</h2><button className="button secondary" onClick={()=>navigate('today')}>Hôm nay và quá hạn<ArrowUpRight size={15}/></button></header><div className="overview-column-head"><span>Tên công việc</span><span>Dự án</span><span>Trạng thái</span><span>Hạn</span></div>
    {groups.filter(group=>group.items.length).map(group=><section className={`overview-group overview-${group.id}`} key={group.id}><h3>{group.label}<small>{group.items.length}</small></h3>{group.items.slice(0,5).map(row)}{group.items.length>5&&<button className="text-button" onClick={()=>navigate('today')}>Xem thêm {group.items.length-5} công việc<ArrowUpRight size={14}/></button>}</section>)}
    {!groups.some(group=>group.items.length)&&<div className="overview-empty"><Check size={28}/><h3>Không có công việc đến hạn.</h3><p>Xem kế hoạch sắp tới hoặc tạo công việc mới.</p><button className="button secondary" onClick={()=>navigate(project?.id??'all')}>Xem danh sách<ArrowUpRight size={15}/></button></div>}
    </section><aside className="overview-support"><section className="panel"><header><h2>Tiến độ dự án</h2><button className="icon-button" aria-label="Tạo dự án" onClick={create}><Plus size={17}/></button></header><div className="overview-projects">{(project?[project]:data.projects).map(owner=>{const all=data.tasks.filter(task=>task.projectId===owner.id);const done=all.filter(task=>task.status==='done').length;const percent=all.length?Math.round(done/all.length*100):0;return <button key={owner.id} className="overview-project" onClick={()=>navigate(owner.id)}><span><ProjectIcon name={owner.icon} color={owner.color} size={18}/><strong>{owner.name}</strong><small>{done}/{all.length}</small></span><div><span className="progress-track"><i style={{width:percent+'%',background:owner.color}}/></span><strong>{percent}%</strong></div></button>;})}{!data.projects.length&&<button className="text-button" onClick={create}><Plus size={16}/>Tạo dự án đầu tiên</button>}</div></section><section className="panel"><header><h2>Docs gần đây</h2><button className="icon-button" aria-label="Mở Docs" onClick={()=>docs()}><ArrowUpRight size={17}/></button></header><div className="overview-recent-docs">{notes.map(({owner,doc}:{owner:Project;doc:ProjectDoc})=><button key={owner.id+doc.id} onClick={()=>docs(owner.id,doc.id)}><FileText size={21}/><span><strong>{doc.title||'Trang chưa đặt tên'}</strong><small style={{color:owner.color}}>{owner.name}</small></span></button>)}{!notes.length&&<p>Ghi chú bạn viết sẽ xuất hiện ở đây.<button className="text-button" onClick={()=>docs()}>Mở Docs<ArrowUpRight size={14}/></button></p>}</div></section></aside></div>;
}
