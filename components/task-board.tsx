'use client';
import { useState, type ReactNode, type CSSProperties } from 'react';
import { Plus } from 'lucide-react';
import { solidColor } from '../lib/color-style';
import type { TaskGroup } from '../lib/task-view';
import type { Task } from '../lib/model';
export function TaskBoard({ groups, renderCard, create, move }: { groups: TaskGroup[]; renderCard:(task:Task)=>ReactNode; create:(group:TaskGroup)=>void; move:(taskId:string,group:TaskGroup)=>void }) {
  const [over,setOver]=useState<string|null>(null);
  return <div className="board" role="tabpanel" tabIndex={0} aria-label="Board công việc" onDragEndCapture={()=>setOver(null)}>{groups.map(group=><div className={`board-column ${over===group.id?'drag-over':''}`} key={group.id} data-group={group.label} style={{'--group-color':group.color,backgroundColor:group.color+'13',borderColor:group.color+'32'} as CSSProperties}
    onDragOver={e=>{if(!e.dataTransfer.types.includes('text/plain'))return;e.preventDefault();e.dataTransfer.dropEffect='move';setOver(group.id);}}
    onDragLeave={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node))setOver(null);}}
    onDrop={e=>{e.preventDefault();const id=e.dataTransfer.getData('text/plain');if(id)move(id,group);setOver(null);}}>
      <div className="board-column-heading"><span><i style={{background:group.color}}/><span className="board-group-label" style={solidColor(group.color)}>{group.label}</span><small>{group.tasks.length}</small></span><button className="icon-button tiny" aria-label={`Thêm công việc ${group.label}`} onClick={()=>create(group)}><Plus size={16}/></button></div>
      <div className="board-cards">{group.tasks.map(renderCard)}{!group.tasks.length&&<div className="column-empty">Kéo công việc vào đây</div>}<button className="board-add" onClick={()=>create(group)}><Plus size={15}/>Thêm công việc</button></div>
    </div>)}</div>;
}
