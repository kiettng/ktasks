'use client';
import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { BookOpen, FileText, FolderPlus, Plus, Search, Trash2, CheckCheck, Folder, ChevronDown, Pencil, Copy, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import type { DocSection, Project, ProjectDoc, Workspace } from '../lib/model';
import { uid } from '../lib/model';
import { MAX_WORKSPACE_BYTES } from '../lib/rich-text';
import { TaskSelect } from './task-select';
import { DocsEditor } from './docs-editor';
import { Modal } from './workspace-forms';
import { ProjectIcon } from './project-icon';
import { PaneResizer } from './pane-resizer';
import { fitNotebookPanes } from '../lib/pane-layout';
import type { PaneLayout } from '../hooks/use-pane-layout';

interface Props {
  layout: PaneLayout;
  data: Workspace; saving: boolean;
  create: (projectId: string, sectionId: string, copy?: ProjectDoc) => ProjectDoc | undefined;
  update: (projectId: string, id: string, patch: Partial<Pick<ProjectDoc, 'title' | 'content' | 'richText' | 'sectionId'>>) => void;
  remove: (projectId: string, doc: ProjectDoc) => void;
  sections: (projectId: string, values: DocSection[], docs?: ProjectDoc[]) => void;
  createProject: () => void;
  initialProjectId?: string; initialPageId?: string;
}
export function ProjectDocs({ data, saving, create, update, remove, sections, createProject, initialProjectId, initialPageId, layout }: Props) {
  const [projectId, setProjectId] = useState(initialProjectId ?? data.projects[0]?.id ?? '');
  const [sectionId, setSectionId] = useState(data.projects.find(project=>project.id===initialProjectId)?.docs?.find(doc=>doc.id===initialPageId)?.sectionId??'');
  const [pageId, setPageId] = useState(initialPageId ?? '');
  const [query, setQuery] = useState('');
  const [treeVisible, setTreeVisible] = useState(() => typeof window === 'undefined' || window.innerWidth >= 1350);
  const [sectionEditor, setSectionEditor] = useState<{ value: string; section?: DocSection } | null>(null);
  const body = useRef<HTMLDivElement>(null);
  const [bodyWidth, setBodyWidth] = useState(0);
  useLayoutEffect(() => {
    if (!body.current) return;
    const measure = () => setBodyWidth(body.current?.clientWidth ?? 0);
    const observer = new ResizeObserver(measure); observer.observe(body.current); measure();
    return () => observer.disconnect();
  }, []);
  const fit = fitNotebookPanes(bodyWidth || layout.viewport - (layout.viewport >= 900 ? layout.sizes.sidebar : 0), layout.sizes.notebooks, layout.sizes.pages, treeVisible);
  const owner = data.projects.find(project => project.id === projectId) ?? data.projects[0];
  const currentSection = owner?.docSections?.find(section => section.id === sectionId) ?? owner?.docSections?.[0];
  const all = data.projects.flatMap(project => (project.docs ?? []).map(doc => ({ doc, project })));
  const pages = query.trim() ? all.filter(({ doc, project }) => `${project.name} ${doc.title} ${doc.content}`.toLocaleLowerCase('vi').includes(query.trim().toLocaleLowerCase('vi')))
    : (owner?.docs ?? []).filter(doc => doc.sectionId === currentSection?.id).map(doc => ({ doc, project: owner! }));
  const active = pages.find(entry => entry.doc.id === pageId && entry.project.id === (query ? projectId : owner?.id)) ?? pages[0];
  const activeSection = active?.project.docSections?.find(section => section.id === active.doc.sectionId);
  const workspaceBytes = useMemo(() => new TextEncoder().encode(JSON.stringify(data)).length, [data]);
  const availableBytes = MAX_WORKSPACE_BYTES - workspaceBytes + (active ? new TextEncoder().encode(JSON.stringify(active.doc)).length : 0) - 1024;
  function selectProject(project: Project) { setProjectId(project.id); setSectionId(project.docSections?.[0]?.id ?? ''); setPageId(''); setQuery(''); }
  function add(copy?: ProjectDoc) {
    const project = copy ? active?.project : owner;
    const section = copy ? active?.doc.sectionId : currentSection?.id;
    if (!project || !section) return;
    const doc = create(project.id, section, copy);
    if (doc) { setProjectId(project.id); setSectionId(section); setQuery(''); setPageId(doc.id); }
  }
  function removeSection() {
    if (!owner || !currentSection || (owner.docSections?.length ?? 0) < 2) return;
    const destination = owner.docSections!.find(section => section.id !== currentSection.id)!;
    if (!window.confirm(`Xóa mục “${currentSection.name}”? Các trang sẽ chuyển sang “${destination.name}” và được giữ lại.`)) return;
    sections(owner.id, owner.docSections!.filter(section => section.id !== currentSection.id), owner.docs?.map(doc => doc.sectionId === currentSection.id ? { ...doc, sectionId: destination.id } : doc));
    setSectionId(destination.id); setPageId('');
  }
  const empty = !data.projects.length;
  return <section className={`notebooks-workspace ${treeVisible ? '' : 'tree-collapsed'}`} aria-label="Sổ ghi chú dự án">
    <header className="notebooks-header"><div><BookOpen size={23}/><div><h1>Docs</h1><p>Ghi chú của bạn, theo từng dự án.</p></div></div><label className="notebooks-search"><Search size={16}/><input aria-label="Tìm trong Docs" placeholder="Tìm trang, nội dung, dự án…" value={query} onChange={event=>setQuery(event.target.value)}/></label><button type="button" className="button primary" disabled={!owner || !currentSection || (owner.docs?.length ?? 0) >= 200} onClick={()=>add()}><Plus size={17}/>Thêm trang</button></header>
    <div ref={body} className="notebooks-body" style={{ '--notebook-pane-width':`${fit.tree}px`, '--page-pane-width':`${fit.pages}px` } as CSSProperties}>
      {treeVisible && <aside className="notebooks-tree" aria-label="Sổ ghi chú"><header><span>SỔ GHI CHÚ</span><button type="button" className="icon-button" title="Tạo dự án và sổ ghi chú" aria-label="Tạo dự án và sổ ghi chú" onClick={createProject}><Plus size={17}/></button></header>
        <nav aria-label="Dự án trong Docs">{data.projects.map(project=><div key={project.id} className="notebook-tree-item"><button type="button" className={`notebook-project ${owner?.id===project.id?'active':''}`} aria-expanded={owner?.id===project.id} onClick={()=>selectProject(project)}><ProjectIcon name={project.icon} color={project.color} size={18}/><span>{project.name}</span><ChevronDown size={13}/></button>{owner?.id===project.id&&<div className="notebook-sections" aria-label={`Các mục của ${project.name}`}>{(project.docSections??[]).map(section=><button type="button" key={section.id} className={currentSection?.id===section.id?'active':''} aria-current={currentSection?.id===section.id?'page':undefined} onClick={()=>{setSectionId(section.id);setPageId('');setQuery('');}}><Folder size={15}/><span>{section.name}</span><small>{(project.docs??[]).filter(doc=>doc.sectionId===section.id).length}</small></button>)}<button type="button" className="add-section" disabled={(project.docSections?.length??0)>=100} onClick={()=>setSectionEditor({value:''})}><Plus size={14}/>Thêm mục</button></div>}</div>)}</nav>
        {empty&&<p className="notebook-tip">Tạo dự án để có sổ ghi chú đầu tiên.</p>}
        <div className="notebook-tip"><BookOpen size={15}/><p>Mỗi dự án có một sổ riêng. Thêm mục và trang để sắp xếp ghi chú.</p></div>
      </aside>}
      {treeVisible&&<PaneResizer label="sổ ghi chú" className="notebook-pane-boundary" owner={body} property="--notebook-pane-width" value={fit.tree} min={Math.min(150,fit.tree)} max={fit.treeMax} defaultValue={layout.defaults.notebooks} change={width=>layout.setSizes({notebooks:width,pages:fit.pages})}/>}
      <aside className="notebook-pages" aria-label="Danh sách trang"><header><div><button type="button" className="icon-button" aria-label={treeVisible?'Thu gọn sổ ghi chú':'Hiện sổ ghi chú'} onClick={()=>setTreeVisible(value=>!value)}>{treeVisible?<PanelLeftClose size={16}/>:<PanelLeftOpen size={16}/>}</button><strong>{query?'Kết quả tìm kiếm':currentSection?.name??'Trang ghi chú'}</strong><span>{pages.length}</span></div>{!query&&currentSection&&<div className="section-actions"><button type="button" className="icon-button" aria-label="Đổi tên mục" title="Đổi tên mục" onClick={()=>setSectionEditor({section:currentSection,value:currentSection.name})}><Pencil size={14}/></button><button type="button" className="icon-button" aria-label="Xóa mục và giữ lại trang" title="Xóa mục và giữ lại trang" disabled={(owner?.docSections?.length??0)<2} onClick={removeSection}><Trash2 size={14}/></button></div>}</header>
        <nav aria-label="Trang ghi chú">{pages.map(entry=><button type="button" key={entry.project.id+':'+entry.doc.id} className={active?.doc.id===entry.doc.id&&active.project.id===entry.project.id?'active':''} aria-current={active?.doc.id===entry.doc.id&&active.project.id===entry.project.id?'page':undefined} onClick={()=>{setPageId(entry.doc.id);setProjectId(entry.project.id);}}><FileText size={17}/><span><strong>{entry.doc.title.trim()||'Trang chưa đặt tên'}</strong><small>{query?entry.project.name+' · ':''}{entry.doc.content.replace(/\s+/g,' ').slice(0,65)||'Chưa có nội dung'}</small></span></button>)}</nav>
        {!pages.length&&<p className="notebook-tip">{query?'Không tìm thấy trang phù hợp.':'Mục này chưa có trang. Thêm trang để bắt đầu.'}</p>}
        {!query&&<button type="button" className="notebook-add-page" disabled={!owner||!currentSection||(owner.docs?.length??0)>=200} onClick={()=>add()}><Plus size={16}/>Thêm trang</button>}
      </aside>
      <PaneResizer label="danh sách trang" className="pages-pane-boundary" owner={body} property="--page-pane-width" value={fit.pages} min={Math.min(140,fit.pages)} max={fit.pagesMax} defaultValue={layout.defaults.pages} change={width=>layout.setSizes(treeVisible?{pages:width,notebooks:fit.tree}:{pages:width})}/>
      {active?<article className="notebook-editor" key={active.project.id+':'+active.doc.id}>
        <header className="notebook-editor-top"><span className="doc-breadcrumb"><ProjectIcon name={active.project.icon} color={active.project.color} size={16}/>{active.project.name}<span>/</span>{activeSection?.name??'Chung'}</span><span className="doc-save-state" role="status"><CheckCheck size={14}/>{saving?'Đang lưu…':'Đã lưu'}</span><button type="button" className="icon-button" title="Nhân bản trang" aria-label="Nhân bản trang" onClick={()=>add(active.doc)}><Copy size={15}/></button><button type="button" className="icon-button" title="Xóa trang" aria-label="Xóa trang" onClick={()=>{if(window.confirm(`Xóa trang “${active.doc.title||'chưa đặt tên'}”? Bạn có thể hoàn tác ngay sau khi xóa.`))remove(active.project.id,active.doc);}}><Trash2 size={15}/></button></header>
        <DocsEditor key={active.project.id+':'+active.doc.id} doc={active.doc} maxBytes={availableBytes} change={patch=>update(active.project.id,active.doc.id,patch)} header={<div className="doc-page-heading"><input className="doc-title" aria-label="Tiêu đề ghi chú" placeholder="Trang chưa đặt tên" maxLength={200} value={active.doc.title} onChange={event=>update(active.project.id,active.doc.id,{title:event.target.value})}/><div><span>Cập nhật {new Intl.DateTimeFormat('vi-VN',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date(active.doc.updatedAt))}</span><TaskSelect control label="Mục của trang" value={active.doc.sectionId??''} choices={(active.project.docSections??[]).map(section=>({value:section.id,label:section.name}))} change={value=>{update(active.project.id,active.doc.id,{sectionId:value});setSectionId(value);setProjectId(active.project.id);setQuery('');}}/></div></div>}/>
        <footer className="notebook-editor-footer"><span>{active.doc.content.trim()?active.doc.content.trim().split(/\s+/).length:0} từ</span><span>Ctrl+B / I / U · Tab trong danh sách để thụt dòng · Tự động lưu</span></footer>
      </article>:<div className="notebook-empty"><BookOpen size={42}/><h2>{empty?'Ghi chú bắt đầu từ một dự án':'Không gian cho những ý tưởng'}</h2><p>{empty?'Tạo dự án, KTask sẽ chuẩn bị sẵn sổ ghi chú cho bạn.':'Thêm trang vào mục này để ghi lại nội dung bạn cần.'}</p><button type="button" className="button primary" onClick={empty?createProject:()=>add()}><Plus size={17}/>{empty?'Tạo dự án':'Thêm trang'}</button></div>}
    </div>
    {sectionEditor&&owner&&<Modal title={sectionEditor.section?'Đổi tên mục':'Thêm mục'} close={()=>setSectionEditor(null)}><form onSubmit={event=>{event.preventDefault();const name=sectionEditor.value.trim();if(!name)return;const values=sectionEditor.section?(owner.docSections??[]).map(section=>section.id===sectionEditor.section!.id?{...section,name}:section):[...(owner.docSections??[]),{id:uid(),name}];sections(owner.id,values);if(!sectionEditor.section){setSectionId(values.at(-1)!.id);setPageId('');setQuery('');}setSectionEditor(null);}}><div className="form-body"><label className="field"><span>Tên mục</span><input autoFocus required maxLength={100} value={sectionEditor.value} placeholder="Ví dụ: API, Biên bản họp, Ý tưởng" onChange={event=>setSectionEditor({...sectionEditor,value:event.target.value})}/></label></div><footer className="form-footer"><button className="button secondary" type="button" onClick={()=>setSectionEditor(null)}>Hủy</button><button className="button primary" type="submit"><FolderPlus size={16}/>{sectionEditor.section?'Lưu tên':'Thêm mục'}</button></footer></form></Modal>}
  </section>;
}
