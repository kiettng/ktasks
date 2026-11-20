'use client';
import { useState } from 'react';
import { FileText, Plus, Search, Trash2, CheckCheck } from 'lucide-react';
import type { Project, ProjectDoc, Workspace } from '../lib/model';
import { TaskSelect } from './task-select';

interface Props {
  data: Workspace; project?: Project; saving: boolean;
  create: (projectId: string) => ProjectDoc | undefined;
  update: (projectId:string,id:string,patch:Partial<Pick<ProjectDoc,'title'|'content'>>) => void;
  remove: (projectId:string,doc:ProjectDoc) => void;
}
export function ProjectDocs({ data, project, saving, create, update, remove }: Props) {
  const [selected,setSelected]=useState('');
  const [query,setQuery]=useState('');
  const [destination,setDestination]=useState(project?.id??data.projects[0]?.id??'');
  const entries=(project?[project]:data.projects).flatMap(owner=>(owner.docs??[]).map(doc=>({doc,owner,key:owner.id+':'+doc.id})));
  const filtered=entries.filter(({doc})=>(doc.title+' '+doc.content).toLocaleLowerCase('vi').includes(query.toLocaleLowerCase('vi')));
  const active=entries.find(entry=>entry.key===selected)??filtered[0];
  function add() { const owner=project?.id??destination;const doc=create(owner);if(doc){setQuery('');setSelected(owner+':'+doc.id);} }
  return <section className="docs-workspace" role="tabpanel" aria-label="Ghi chú dự án">
    <aside className="docs-sidebar" aria-label="Danh sách ghi chú">
      <header><div><FileText size={17}/><strong>Docs</strong><span>{entries.length}</span></div><button className="icon-button" aria-label="Thêm ghi chú" disabled={!data.projects.length||(project?.docs?.length??0)>=200} onClick={add}><Plus size={18}/></button></header>
      {!project&&data.projects.length>0&&<TaskSelect label="Dự án ghi chú mới" value={destination} choices={data.projects.map(p=>({value:p.id,label:p.name}))} change={setDestination} control/>}
      <label className="docs-search"><Search size={14}/><input aria-label="Tìm ghi chú" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Tìm ghi chú…"/></label>
      <nav aria-label="Ghi chú">{filtered.map(entry=><button key={entry.key} className={active?.key===entry.key?'active':''} aria-current={active?.key===entry.key?'page':undefined} onClick={()=>setSelected(entry.key)}><FileText size={16}/><span><strong>{entry.doc.title.trim()||'Ghi chú mới'}</strong><small>{!project?entry.owner.name+' · ':''}{entry.doc.content.replace(/\s+/g,' ').slice(0,70)||'Chưa có nội dung'}</small></span></button>)}</nav>
      {!filtered.length&&<p className="docs-no-results">{query?'Không tìm thấy ghi chú.':'Ghi lại ý tưởng, cuộc họp và những việc cần nhớ.'}</p>}
      <button className="docs-add" disabled={!data.projects.length} onClick={add}><Plus size={15}/>Ghi chú mới</button>
    </aside>
    {active?<article className="doc-editor" key={active.key}>
      <div className="doc-editor-toolbar"><span>{active.owner.name}</span><span className="doc-save-state" role="status"><CheckCheck size={14}/>{saving?'Đang lưu…':'Đã lưu'}</span><button className="icon-button" aria-label="Xóa ghi chú" title="Xóa ghi chú" onClick={()=>{if(window.confirm('Xóa ghi chú này?'))remove(active.owner.id,active.doc);}}><Trash2 size={16}/></button></div>
      <div className="doc-paper"><FileText className="doc-paper-icon" size={30}/><input className="doc-title" aria-label="Tiêu đề ghi chú" placeholder="Ghi chú mới" maxLength={200} value={active.doc.title} onChange={e=>update(active.owner.id,active.doc.id,{title:e.target.value})}/>
        <p className="doc-updated">Cập nhật {new Intl.DateTimeFormat('vi-VN',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date(active.doc.updatedAt))}</p>
        <textarea className="doc-content" aria-label="Nội dung ghi chú" placeholder="Viết ghi chú của bạn ở đây…" maxLength={100000} value={active.doc.content} onChange={e=>update(active.owner.id,active.doc.id,{content:e.target.value})}/>
        <div className="doc-word-count">{active.doc.content.trim()?active.doc.content.trim().split(/\s+/).length:0} từ · Tự động lưu</div>
      </div>
    </article>:<div className="docs-empty"><FileText size={40}/><h2>Không gian cho những ý tưởng</h2><p>Tạo ghi chú đầu tiên cho {project?.name??'dự án của bạn'}.</p><button className="button primary" disabled={!data.projects.length} onClick={add}><Plus size={16}/>Tạo ghi chú</button></div>}
  </section>;
}
