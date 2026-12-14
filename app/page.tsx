
'use client';
import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties } from 'react';
import { LayoutDashboard, CalendarDays, Plus, Search, ChevronRight, ArrowUpRight, Check, Clock3, CircleCheck, ListTodo, Columns3, SlidersHorizontal, Folder, Menu, Download, Upload, MoreHorizontal, X, Flag, AlertCircle, CheckCircle2, ChevronDown, HardDrive, RotateCcw, Filter, FileText } from 'lucide-react';
import { createWorkspace, STORAGE_KEY, STATUSES, PRIORITIES, stats, localDate, uid, filterTasks, isOverdue, dateLabel, parseWorkspace, ruleColor, type Task, type Workspace, type Project, type Status, type Field, type Value, type ProjectDoc, type RowRule } from '../lib/model';
import { flushSync } from 'react-dom';
import { workspaceRepository, isDesktop, saveBackup, chooseBackup } from '../lib/workspace-storage';
import { initializeNotebook, initializeNotebooks } from '../lib/notebooks';
import { WorkspaceOverview } from '../components/workspace-overview';
import type { DocSection } from '../lib/model';
import { flushDocJobs } from '../lib/doc-editor-jobs';
import { RowFormattingForm } from '../components/row-formatting-form';
import { ProjectIcon } from '../components/project-icon';
import { TaskDetails } from '../components/task-details';
import { TaskList } from '../components/task-list';
import { TaskSelect } from '../components/task-select';
import { TaskBoard } from '../components/task-board';
import { ViewControls } from '../components/view-controls';
import { ColorPicker } from '../components/color-picker';
import { useTaskView } from '../hooks/use-task-view';
import { usePaneLayout } from '../hooks/use-pane-layout';
import { PaneResizer } from '../components/pane-resizer';
import { sortTasks, taskGroups, viewFields, groupingFields, groupPatch, type TaskGroup } from '../lib/task-view';
import { AppIcon } from '../components/app-icon';
import { priorityColor } from '../lib/model';
import { solidColor } from '../lib/color-style';
import type { TextScale } from '../lib/column-preferences';
import { FieldsForm, Modal, ProjectForm, TaskForm } from '../components/workspace-forms';
const ProjectDocs = lazy(() => import('../components/project-docs').then(module => ({default: module.ProjectDocs})));
type View = 'list' | 'board' | 'docs';
type Toast = { text: string; undo?: () => void };
function tint(color: string): CSSProperties { return { color, backgroundColor: color + '12' }; }
function CustomValue({ field, value }: { field: Field; value: Value | undefined }) { const color = ruleColor(field, value); return <span className={color ? 'custom-value colored' : 'custom-value'} style={color ? solidColor(color) : undefined}>{value === undefined || value === '' ? '—' : field.type === 'checkbox' ? value ? '✓ Có' : 'Không' : field.type === 'date' ? dateLabel(String(value)) : String(value)}</span>; }

export default function Home() {
  const panes = usePaneLayout();
  const [data, setData] = useState<Workspace | null>(null);
  const [scope, setScope] = useState('all');
  const [projectOverview, setProjectOverview] = useState(false);
  const [view, setView] = useState<View>('list');
  const [docTarget,setDocTarget] = useState<{projectId?:string;docId?:string}>({});
  const [textScale, setTextScale] = useState<TextScale>('medium');
  const [quickTaskStatus, setQuickTaskStatus] = useState<Status | null>(null);
  const [quickDefaults,setQuickDefaults]=useState<Partial<Task>>({});
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mobileDetails, setMobileDetails] = useState(false);
  const [detailsExpanded, setDetailsExpanded] = useState(false);
  const detailTrigger = useRef<HTMLElement | null>(null);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [hideDone, setHideDone] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [taskDraft, setTaskDraft] = useState<Task | null>(null);
  const [projectEditor, setProjectEditor] = useState<Project | 'new' | null>(null);
  const [fieldProject, setFieldProject] = useState<Project | null>(null);
  const [settings, setSettings] = useState(false);
  const [formatProject,setFormatProject]=useState<Project|null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const [storageError, setStorageError] = useState('');
  const [saving, setSaving] = useState(false);
  const [storagePath, setStoragePath] = useState('');
  const saveSequence = useRef(0);
  const [invalidStorage, setInvalidStorage] = useState(false);
  const [today, setToday] = useState(() => localDate());
  const importInput = useRef<HTMLInputElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const dataRef = useRef<Workspace | null>(null);
  const persisted = useRef('');
  useEffect(() => {
    let disposed = false;
    workspaceRepository().load().then(({ data: loaded, path }) => {
      if (disposed) return; try { const prefs = JSON.parse(localStorage.getItem('mynote.focus.preferences') || '{}'); if (['list', 'board', 'docs'].includes(prefs.view)) setView(prefs.view); else if (prefs.view === 'table') setView('list'); if (['small', 'medium', 'large'].includes(prefs.textScale)) setTextScale(prefs.textScale); if (typeof prefs.hideDone === 'boolean') setHideDone(prefs.hideDone); } catch { /* Preferences are independent of workspace data. */ }
      persisted.current = workspaceRepository().rawSnapshot; setStoragePath(path); setData(initializeNotebooks(loaded));
      if (loaded.projects.length) { setScope(loaded.projects[0].id); const first = loaded.tasks.find(t => t.projectId === loaded.projects[0].id && t.status === 'doing') ?? loaded.tasks.find(t => t.projectId === loaded.projects[0].id); setSelectedId(first?.id ?? null); }
    }).catch(() => { if (!disposed) { setInvalidStorage(true); setStorageError('Không thể đọc dữ liệu đã lưu. Bản gốc được giữ nguyên; hãy xuất bản sao lưu để khôi phục.'); } });

    const onFocus = () => setToday(localDate());
    window.addEventListener('focus', onFocus); const timer = setInterval(onFocus, 60000);
    return () => { disposed = true; window.removeEventListener('focus', onFocus); clearInterval(timer); };
  }, []);
  useEffect(() => {
    dataRef.current = data; if (!data || invalidStorage) return;
    const sequence = ++saveSequence.current; queueMicrotask(() => { if (sequence === saveSequence.current) setSaving(true); });
    try {
      workspaceRepository().save(data).then(json => { if (sequence === saveSequence.current) { persisted.current = json; setStorageError(''); setSaving(false); } }).catch(error => { if (sequence === saveSequence.current) { setSaving(false); setStorageError('Chưa lưu được dữ liệu: ' + String(error) + '. Hãy xuất sao lưu trước khi đóng.'); } });
    } catch (error) { queueMicrotask(() => { setSaving(false); setStorageError('Dữ liệu chưa hợp lệ: ' + String(error)); }); }
  }, [data, invalidStorage]);
  useEffect(() => {
    if (!isDesktop()) return;
    let release: (() => void) | undefined; let disposed = false; let closing = false;
    import('@tauri-apps/api/window').then(async ({ getCurrentWindow }) => {
      const current = getCurrentWindow();
      release = await current.onCloseRequested(async event => {
        if (closing) return; event.preventDefault(); if (document.querySelector('dialog[open] form') && !window.confirm('Đang có biểu mẫu chưa đóng. Thoát và bỏ các chỉnh sửa chưa lưu trong biểu mẫu?')) return;
        try {
          await flushDocJobs();
          flushSync(() => { const active = document.activeElement; if (active instanceof HTMLElement) active.blur(); });
          await workspaceRepository().flush(); closing = true; await current.close();
        } catch (error) { setStorageError('Không thể lưu trước khi thoát. Hãy xuất sao lưu. ' + String(error)); }
      });
      if (disposed) release();
    }).catch(error => setStorageError('Không thể theo dõi thao tác đóng ứng dụng: ' + String(error)));
    return () => { disposed = true; release?.(); };
  }, []);
  useEffect(() => { if (data) try { localStorage.setItem('mynote.focus.preferences', JSON.stringify({ view, hideDone, textScale })); } catch { /* Workspace persistence displays its own error. */ } }, [view, hideDone, textScale, data]);
  useEffect(() => {
    const handle = (event: StorageEvent) => { if (isDesktop()) return; if (event.key !== STORAGE_KEY || !event.newValue) return; try { const remote = parseWorkspace(JSON.parse(event.newValue)); const current = dataRef.current; if (current && JSON.stringify(current) !== persisted.current) { setStorageError('Một tab khác vừa thay đổi dữ liệu. Hãy xuất bản sao lưu trước khi tải lại trang.'); return; } persisted.current = event.newValue; setData(initializeNotebooks(remote)); setTaskDraft(null); setFieldProject(null); setProjectEditor(null); } catch { setStorageError('Tab khác có dữ liệu không hợp lệ. Dữ liệu hiện tại được giữ nguyên.'); } };
    window.addEventListener('storage', handle); return () => window.removeEventListener('storage', handle);
  }, []);
  useEffect(() => { const resize = () => { if (window.innerWidth >= 900) setMobileDetails(false); }; window.addEventListener('resize', resize); return () => window.removeEventListener('resize', resize); }, []);
  useEffect(() => { if (!toast) return; const timer = setTimeout(() => setToast(null), 7000); return () => clearTimeout(timer); }, [toast]);
  useEffect(() => { const handler = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key === 'k' && !document.querySelector('dialog[open]')) { e.preventDefault(); if(view==='docs')document.querySelector<HTMLInputElement>('.notebooks-search input')?.focus();else searchInput.current?.focus(); } }; window.addEventListener('keydown', handler); return () => window.removeEventListener('keydown', handler); }, [view]);
  function closeDetails() { setSelectedId(null); setMobileDetails(false); setDetailsExpanded(false); requestAnimationFrame(() => { if (detailTrigger.current?.isConnected) detailTrigger.current.focus(); else document.getElementById('main-content')?.focus(); }); }
  function openDetails(task: Task) { detailTrigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null; setProjectOverview(false); if (scope === 'overview') setScope(task.projectId); setSelectedId(task.id); setMobileDetails(window.matchMedia('(max-width: 899px)').matches); }
  function deleteTask(task: Task) { setData(d => d ? { ...d, tasks: d.tasks.filter(t => t.id !== task.id) } : d); setSelectedId(null); setMobileDetails(false); notify('Đã xóa công việc.', () => setData(d => d && d.projects.some(p => p.id === task.projectId) ? { ...d, tasks: [...d.tasks.filter(t => t.id !== task.id), task] } : d)); }
  const notify = (text: string, undo?: () => void) => setToast({ text, undo });
  function navigate(next: string) { setView(previous=>next==='docs'?'docs':previous==='docs'?'list':previous); setQuickTaskStatus(null); setDetailsExpanded(false); const first = data?.tasks.find(t => t.projectId === next && t.status === 'doing') ?? data?.tasks.find(t => t.projectId === next); setSelectedId(first?.id ?? null); setMobileDetails(false); setProjectOverview(false); setScope(next); setQuery(''); setStatus('all'); setMobileNav(false); }
  function updateTask(id: string, patch: Partial<Task>) { setData(d => d ? { ...d, tasks: d.tasks.map(t => t.id === id ? { ...t, ...patch } : t) } : d); }
  function beginQuickTask(status: Status = 'inbox', defaults: Partial<Task> = {}) { if (!data?.projects.length) { setProjectEditor('new'); return; } setQuickDefaults(defaults); setQuickTaskStatus(status); setSelectedId(null); setMobileDetails(false); }
  function saveQuickTask(task: Task) { setData(d => d ? { ...d, tasks: [...d.tasks, task] } : d); setQuickTaskStatus(null); setQuery(''); setStatus('all'); if (task.status === 'done') setHideDone(false); if (scope === 'today') { navigate(task.projectId); setSelectedId(null); } notify('Đã thêm công việc.'); }
  function openDocs(projectId?:string,docId?:string) { setDocTarget({projectId,docId});navigate('docs'); }
  function createDoc(projectId:string,sectionId:string,copy?:ProjectDoc):ProjectDoc|undefined {
    const owner=dataRef.current?.projects.find(p=>p.id===projectId);
    if(!owner||(owner.docs?.length??0)>=200||!owner.docSections?.some(section=>section.id===sectionId)){notify('Mỗi dự án có tối đa 200 trang.');return;}
    const now=new Date().toISOString(),doc:ProjectDoc={...(copy?structuredClone(copy):{}),id:uid(),title:copy?(copy.title+' (bản sao)').slice(0,200):'Trang mới',content:copy?.content??'',sectionId,createdAt:now,updatedAt:now};
    if(new TextEncoder().encode(JSON.stringify(dataRef.current)).length+new TextEncoder().encode(JSON.stringify(doc)).length>15*1024*1024-1024){notify('Dữ liệu đã gần 15 MB. Hãy bớt ảnh hoặc trang không cần thiết trước khi thêm.');return;}
    setData(current=>current?{...current,projects:current.projects.map(p=>p.id===projectId?{...p,docs:[...(p.docs??[]),doc]}:p)}:current);return doc;
  }
  function updateDoc(projectId:string,id:string,patch:Partial<Pick<ProjectDoc,'title'|'content'|'richText'|'sectionId'>>) {
    setData(current=>current?{...current,projects:current.projects.map(p=>p.id===projectId?{...p,docs:(p.docs??[]).map(doc=>doc.id===id?{...doc,...patch,updatedAt:new Date().toISOString()}:doc)}:p)}:current);
  }
  function updateDocSections(projectId:string,values:DocSection[],docs?:ProjectDoc[]) {
    setData(current=>current?{...current,projects:current.projects.map(p=>p.id===projectId?{...p,docSections:values,...(docs?{docs}:{})}:p)}:current);
  }
  function removeDoc(projectId:string,doc:ProjectDoc) {
    setData(current=>current?{...current,projects:current.projects.map(p=>p.id===projectId?{...p,docs:(p.docs??[]).filter(d=>d.id!==doc.id)}:p)}:current);
    notify('Đã xóa trang.',()=>setData(current=>current?{...current,projects:current.projects.map(p=>p.id===projectId&&(p.docs?.length??0)<200?{...p,docs:[...(p.docs??[]).filter(d=>d.id!==doc.id),{...doc,sectionId:p.docSections?.some(section=>section.id===doc.sectionId)?doc.sectionId:p.docSections?.[0]?.id}]}:p)}:current));
  }
  function newTask(projectId?: string, taskStatus: Status = 'inbox') { if (!data?.projects.length) { setProjectEditor('new'); notify('Tạo dự án đầu tiên để thêm công việc.'); return; } setTaskDraft({ id: uid(), projectId: projectId ?? (data.projects.some(p => p.id === scope) ? scope : data.projects[0].id), title: '', description: '', status: taskStatus, priority: 'medium', due: '', values: {}, createdAt: new Date().toISOString() }); }
  async function download(content: string, name: string) { return saveBackup(content, name); }
  async function exportData() { if (!data) return; try { if (await download(JSON.stringify(data, null, 2), `ktasks-${localDate()}.json`)) notify('Đã xuất bản sao lưu.'); } catch (error) { notify('Không thể xuất sao lưu: ' + String(error)); } }
  async function importData(file?: File, rawText?: string) {
    if (!file && rawText === undefined) return;
    try {
      if (file && file.size > 15 * 1024 * 1024) throw new Error('Tệp quá lớn. Giới hạn 15 MB.');
      const incoming = initializeNotebooks(parseWorkspace(JSON.parse(rawText ?? await file!.text())));
      if (!window.confirm(`Thay dữ liệu hiện tại bằng ${incoming.projects.length} dự án và ${incoming.tasks.length} công việc từ bản sao lưu?`)) return;
      if (data && !(await download(JSON.stringify(data, null, 2), `ktasks-truoc-khoi-phuc-${localDate()}.json`))) return;
      setInvalidStorage(false); setData(incoming); navigate('overview'); setSettings(false); notify('Đã khôi phục dữ liệu.');
    } catch (error) { notify(error instanceof Error ? error.message : String(error)); }
    finally { if (importInput.current) importInput.current.value = ''; }
  }
  async function pickImport() { if (!isDesktop()) { importInput.current?.click(); return; } try { const raw = await chooseBackup(); if (raw !== null) await importData(undefined, raw); } catch (error) { notify('Không thể nhập sao lưu: ' + String(error)); } }
  const project = data?.projects.find(p => p.id === scope);
  const scopeKey = project ? 'project:' + project.id : 'scope:' + scope;
  const taskView = useTaskView(scopeKey);
  const viewSettings = { ...taskView.settings, sort: viewFields(project).some(f=>f.value===taskView.settings.sort)?taskView.settings.sort:'due', group: groupingFields(project).some(f=>f.value===taskView.settings.group)?taskView.settings.group:'status' };
  const importElement = <input ref={importInput} type="file" accept=".json,application/json" hidden onChange={e => void importData(e.target.files?.[0])} />;
  if (!data) return <main className="boot"><AppIcon/><h1>KTask</h1>{invalidStorage ? <><p role="alert">{storageError}</p><div className="button-row"><button className="button secondary" onClick={() => { void download(workspaceRepository().rawSnapshot, 'ktasks-can-khoi-phuc.json').catch(error => notify(String(error))); }}>Xuất dữ liệu gốc</button><button className="button primary" onClick={() => void pickImport()}>Nhập bản sao lưu</button><button className="button secondary" onClick={() => { if (window.confirm('Bắt đầu lại sẽ thay thế dữ liệu hiện tại. Bạn đã lưu bản gốc chưa?')) { setInvalidStorage(false); setData(initializeNotebooks(createWorkspace())); } }}>Bắt đầu lại</button></div>{importElement}{toast && <p role="status">{toast.text}</p>}</> : <p>Đang mở không gian làm việc…</p>}</main>;
  const isDashboard = view !== 'docs' && (scope === 'overview' || (!!project && projectOverview));
  const scopedTasks = project ? data.tasks.filter(t => t.projectId === scope) : scope === 'today' ? data.tasks.filter(t => !!t.due && t.due <= today && t.status !== 'done') : data.tasks;
  const summary = stats(scopedTasks, today);
  const visible = sortTasks(filterTasks(data.tasks, { project: project?.id, todayOnly: scope === 'today', query, status, hideDone, today }), viewSettings.sort, viewSettings.direction, data);
  const groupedTasks = taskGroups(visible, data, viewSettings.group, project).filter(group => !(hideDone && viewSettings.group==='status' && group.value==='done'));
  const donePercent = summary.total ? Math.round(summary.done / summary.total * 100) : 0;
  const title = view === 'docs' ? 'Docs' : project?.name ?? (scope === 'today' ? 'Hôm nay' : scope === 'all' || query ? 'Tất cả công việc' : 'Tổng quan công việc');
  const selectedTask = view==='docs'?undefined:data.tasks.find(t => t.id === selectedId);
  const detailContent = selectedTask ? <TaskDetails key={selectedTask.id} task={selectedTask} data={data} update={patch => updateTask(selectedTask.id, patch)} remove={() => deleteTask(selectedTask)} close={closeDetails} expanded={detailsExpanded} toggleSize={() => setDetailsExpanded(value => !value)} /> : null;
  const subtaskProgress = (task: Task) => task.subtasks?.length ? <span className="row-subtask-count" title="Tiến độ công việc con">{task.subtasks.filter(s => s.done).length}/{task.subtasks.length} <span>việc con</span></span> : null;
  const getProject = (task: Task) => data.projects.find(p => p.id === task.projectId)!;
  const statusBadge = (task: Task, interactive = false) => interactive?<TaskSelect label={`Trạng thái: ${task.title}`} value={task.status} choices={STATUSES.map(s=>({value:s.id,label:s.label,color:data.statusColors[s.id]}))} change={status=>updateTask(task.id,{status:status as Status})} dot/>:<span className={`status-badge ${interactive ? 'editable-badge' : ''}`} style={solidColor(data.statusColors[task.status])}><i style={{ background: data.statusColors[task.status] }} />{STATUSES.find(s => s.id === task.status)?.label}</span>;
  const completeButton = (task: Task) => <button className={`complete-button ${task.status === 'done' ? 'checked' : ''}`} aria-label={`${task.status === 'done' ? 'Mở lại' : 'Hoàn thành'}: ${task.title}`} onClick={() => updateTask(task.id, { status: task.status === 'done' ? 'inbox' : 'done' })}>{task.status === 'done' && <Check size={12} strokeWidth={3} />}</button>;
  const priorityBadge = (task: Task) => { const p = PRIORITIES.find(p => p.id === task.priority)!; return <span className="priority" style={solidColor(priorityColor(data,p.id))}><Flag size={13} />{p.label}</span>; };
  const dueLabel = (task: Task) => <span className={`due-label ${isOverdue(task, today) ? 'overdue' : ''}`}><CalendarDays size={13} />{task.due === today ? 'Hôm nay' : dateLabel(task.due)}{isOverdue(task, today) && <span className="sr-only"> (Quá hạn)</span>}</span>;
  function groupDraft(group?: TaskGroup): Task {
    const base:Task={id:uid(),projectId:project?.id??data!.projects[0]?.id??'',title:'',description:'',status:'inbox',priority:'medium',due:'',values:{},createdAt:new Date().toISOString()};
    return group?{...base,...groupPatch(base,viewSettings.group,group.value,data!,project)}:base;
  }
  function createInGroup(group?: TaskGroup) { const draft=groupDraft(group);beginQuickTask(draft.status,draft); }
  function moveToGroup(id:string,group:TaskGroup) {
    const task=data!.tasks.find(t=>t.id===id);if(!task||viewSettings.group==='none')return;
    const patch=groupPatch(task,viewSettings.group,group.value,data!,project);
    if(viewSettings.group==='project'&&patch.values&&Object.keys(patch.values).length<Object.keys(task.values).length&&!window.confirm('Dự án đích không có một số trường hiện tại. Chuyển dự án và bỏ các giá trị không tương thích?'))return;
    updateTask(id,patch);
  }
  const taskCard = (t:Task) => <article key={t.id} className="task-card" draggable={viewSettings.group!=='none'} onDragStart={e => { e.dataTransfer.setData('text/plain', t.id); e.dataTransfer.effectAllowed = 'move'; }}><div className="card-top">{priorityBadge(t)}<button className="icon-button tiny" aria-label={`Chi tiết: ${t.title}`} onClick={() => openDetails(t)}><MoreHorizontal size={17} /></button></div><button className={`card-title ${t.status === 'done' ? 'completed-title' : ''}`} onClick={() => openDetails(t)}>{t.title}</button>{!project && <span className="card-project"><i style={{ background: getProject(t).color }} />{getProject(t).name}</span>}{!!t.subtasks?.length&&<div className="card-subtasks">{t.subtasks.slice(0,3).map(child=><label key={child.id}><input type="checkbox" checked={child.done} aria-label={`Công việc con: ${child.title}`} onChange={()=>updateTask(t.id,{subtasks:t.subtasks!.map(value=>value.id===child.id?{...value,done:!value.done}:value)})}/><span className={child.done?'completed-title':''}>{child.title}</span></label>)}</div>}<div className="card-fields">{subtaskProgress(t)}{getProject(t).fields.filter(f => t.values[f.id] !== undefined && t.values[f.id] !== '').slice(0, 2).map(f => <CustomValue key={f.id} field={f} value={t.values[f.id]} />)}</div><div className="card-footer">{dueLabel(t)}{completeButton(t)}</div><div className="card-status">{statusBadge(t, true)}</div></article>;
  const detailMaximum = Math.max(300, Math.min(800, panes.viewport - panes.sizes.sidebar - 300));
  const detailWidth = Math.min(detailMaximum, detailsExpanded ? Math.max(panes.sizes.details, Math.round((panes.viewport-panes.sizes.sidebar)*.65)) : panes.sizes.details);
  return <div ref={panes.rootRef} style={{ '--sidebar-pane-width':`${panes.sizes.sidebar}px`, '--detail-pane-width':`${detailWidth}px` } as CSSProperties} data-text-scale={textScale} className={`workspace focus-app precise-app ${isDashboard ? 'dashboard-screen' : 'task-screen'} ${view==='docs'?'docs-screen':''}`}><a className="skip-link" href="#main-content">Đến nội dung chính</a><header className="focus-header">
  <div className="workspace-brand"><button className="icon-button mobile-sidebar-toggle" aria-label="Hiện dự án" aria-expanded={mobileNav} aria-controls="workspace-sidebar" onClick={() => setMobileNav(v => !v)}><Menu size={19} /></button><span className="workspace-brand-icon"><AppIcon/></span><span>KTask</span><span className="workspace-brand-divider" /><span className="workspace-brand-caption">Không gian cá nhân</span></div>
  <div className="workspace-breadcrumb">{view==='docs'?'Không gian cá nhân / Docs':project?'Dự án / '+project.name:scope==='overview'?'Không gian cá nhân / Tổng quan':'Không gian cá nhân / Công việc'}</div>
  <button className="workspace-quick-search" aria-label={view === 'docs' ? 'Tìm trong Docs' : 'Tìm kiếm công việc'} onClick={() => { if(view==='docs'){document.querySelector<HTMLInputElement>('.notebooks-search input')?.focus();return;} navigate('all'); requestAnimationFrame(() => searchInput.current?.focus()); }}><Search size={15} /><span>Tìm kiếm công việc...</span><kbd>Ctrl K</kbd></button>
  <div className="workspace-top-actions"><span className="workspace-local"><HardDrive size={13} />Cá nhân</span><button className="account-button" aria-label="Cài đặt & dữ liệu" onClick={() => setSettings(true)}><span className="avatar small">K</span><ChevronDown size={13} /></button></div>
</header>
<nav className="workspace-rail" aria-label="Truy cập nhanh"><div className="rail-top"><button className={scope === 'overview' ? 'active' : ''} aria-label="Mở tổng quan" onClick={() => navigate('overview')}><LayoutDashboard size={21} /><span>Tổng quan</span></button><button className={project ? 'active' : ''} aria-label="Mở dự án" onClick={() => navigate(data.projects[0]?.id ?? 'all')}><Folder size={21} /><span>Dự án</span></button><button className={scope === 'all' ? 'active' : ''} aria-label="Mở tất cả công việc" onClick={() => navigate('all')}><CircleCheck size={21} /><span>Công việc</span></button><button className={scope === 'today' ? 'active' : ''} aria-label="Mở hôm nay" onClick={() => navigate('today')}><CalendarDays size={21} /><span>Hôm nay</span></button></div><button aria-label="Quản lý dữ liệu" onClick={() => setSettings(true)}><SlidersHorizontal size={20} /><span>Cài đặt</span></button></nav>
{mobileNav && <button className="sidebar-scrim" aria-label="Đóng danh sách dự án" onClick={() => setMobileNav(false)} />}
<aside id="workspace-sidebar" className={`workspace-sidebar ${mobileNav ? 'is-open' : ''}`} aria-label="Không gian làm việc">
  <div className="sidebar-workspace-title"><span className="workspace-avatar">K</span><div><strong>Không gian cá nhân</strong><span>Quản lý theo cách của bạn</span></div><button className="icon-button sidebar-close" aria-label="Đóng sidebar" onClick={() => setMobileNav(false)}><X size={17} /></button></div>
  <nav className="workspace-side-nav" aria-label="Điều hướng chính"><button className={scope === 'overview' ? 'active' : ''} onClick={() => navigate('overview')}><LayoutDashboard size={17} />Tổng quan</button><button className={scope === 'all' ? 'active' : ''} onClick={() => navigate('all')}><CircleCheck size={17} />Công việc<span className="sidebar-count">{data.tasks.length}</span></button><button className={scope === 'today' ? 'active' : ''} onClick={() => navigate('today')}><CalendarDays size={17} />Hôm nay</button><button className={view==='docs'?'active':''} onClick={()=>openDocs()}><FileText size={17}/>Docs</button></nav>
  <div className="sidebar-section-heading"><span>DỰ ÁN CỦA BẠN</span><button className="icon-button new-project" aria-label="Tạo dự án" title="Tạo dự án" onClick={() => setProjectEditor('new')}><Plus size={16} /></button></div>
  <div className="project-switcher"><nav aria-label="Dự án">{data.projects.map(p => <button key={p.id} className={view!=='docs'&&scope === p.id ? 'active' : ''} onClick={() => navigate(p.id)}><ProjectIcon name={p.icon} color={p.color} size={17} /><span>{p.name}</span><small aria-hidden="true">{data.tasks.filter(t => t.projectId === p.id).length}</small></button>)}</nav></div>
  <button className="sidebar-add-project" onClick={() => setProjectEditor('new')}><Plus size={15} />Dự án mới</button>
  <div className="sidebar-bottom"><span><span className="sidebar-online-dot" />Không gian riêng của bạn</span><button onClick={() => setSettings(true)}><HardDrive size={15} />Sao lưu & dữ liệu<ChevronRight size={14} /></button></div>
</aside><PaneResizer label="thanh bên" className="sidebar-pane-boundary" owner={panes.rootRef} property="--sidebar-pane-width" value={panes.sizes.sidebar} min={panes.limits.sidebar.min} max={panes.limits.sidebar.max} defaultValue={panes.defaults.sidebar} change={width=>panes.setSize('sidebar',width)}/><div className={`main-shell ${!isDashboard && selectedTask ? 'has-details' : ''} ${detailsExpanded ? 'details-expanded' : ''}`}>
  <main id="main-content" className="main-content" tabIndex={-1}>{storageError && <div className="storage-alert" role="alert"><AlertCircle size={18} /><span>{storageError}</span><button onClick={() => setData(d => d ? { ...d } : d)}>Thử lưu lại</button><button onClick={exportData}>Xuất sao lưu</button></div>}{view!=='docs'&&<><section className="page-heading"><div><h1>{project && <span className="project-title-icon" style={tint(project.color)}><ProjectIcon name={project.icon} color={project.color} size={22}/></span>}{title}{project && <button className="icon-button" aria-label="Chỉnh sửa dự án" onClick={() => setProjectEditor(project)}><MoreHorizontal size={20} /></button>}</h1><p>{project?.description ?? (scope === 'today' ? 'Công việc đến hạn hôm nay và còn quá hạn' : isDashboard ? 'Tiến độ và trạng thái các dự án của bạn' : 'Quản lý công việc trên tất cả dự án')}</p></div><button className="button primary add-task-button" onClick={() => newTask()}><Plus size={16} />Tạo tác vụ</button></section>
  <div className="work-tabs"><div className="view-tabs" role="tablist" aria-label="Chế độ xem"><button role="tab" aria-selected={isDashboard} className={isDashboard ? 'active' : ''} onClick={() => { setQuery(''); if(project)setProjectOverview(true);else navigate('overview'); }}><LayoutDashboard size={14} />Tổng quan</button>{([{ id: 'list', title: 'Danh sách', icon: ListTodo }, { id: 'board', title: 'Board', icon: Columns3 }] as const).map(v => <button key={v.id} role="tab" aria-selected={!isDashboard && view === v.id} onClick={() => { setProjectOverview(false); if (scope === 'overview') navigate('all'); setView(v.id); }} className={!isDashboard && view === v.id ? 'active' : ''}><v.icon size={14} />{v.title}</button>)}</div><div className="tab-actions"><button className="text-button customize" aria-label={project ? 'Tùy chỉnh trường' : 'Tùy chỉnh màu'} title={project ? 'Tùy chỉnh trường' : 'Tùy chỉnh màu'} onClick={() => project ? setFieldProject(project) : setSettings(true)}><SlidersHorizontal size={16} aria-hidden="true" /><span className="control-label">{project ? 'Tùy chỉnh trường' : 'Tùy chỉnh màu'}</span></button><button className="focus-add-button" onClick={() => view === 'list' && !isDashboard ? beginQuickTask() : newTask()}><Plus size={16} aria-hidden="true" />Tạo tác vụ</button></div></div>
  </>}
  {isDashboard && <section className="stats-grid" aria-label="Thống kê công việc">{[{ key: 'today', label: 'Hôm nay', value: scopedTasks.filter(t=>t.due===today&&t.status!=='done').length, icon: CalendarDays, color: '#1d4ed8', caption: 'Công việc đến hạn hôm nay' }, { key: 'doing', label: 'Đang làm', value: summary.doing, icon: Clock3, color: '#2563eb', caption: 'Công việc đang thực hiện' }, { key: 'overdue', label: 'Quá hạn', value: summary.overdue, icon: Flag, color: '#e11d48', caption: 'Công việc cần chú ý' }].map(s => <div className={`stat-card stat-${s.key}`} key={s.key}><div className="stat-label"><span>{s.label}</span><span className="stat-icon" style={tint(s.color)}><s.icon size={17} /></span></div><div className="stat-value">{s.value.toString().padStart(2, '0')}{s.key === 'done' && <span className="stat-pill"><ArrowUpRight size={12} />{donePercent}%</span>}</div><span className="stat-caption">{s.caption}</span></div>)}</section>}
  {isDashboard ? <WorkspaceOverview data={data} project={project} today={today} open={openDetails} update={updateTask} navigate={navigate} docs={openDocs} create={()=>setProjectEditor('new')}/> : view==='docs'?<Suspense fallback={<div className="notebook-empty">Đang mở Docs…</div>}><ProjectDocs layout={panes} key={(docTarget.projectId??'all')+':'+(docTarget.docId??'')} initialProjectId={docTarget.projectId} initialPageId={docTarget.docId} data={data} saving={saving} create={createDoc} update={updateDoc} remove={removeDoc} sections={updateDocSections} createProject={()=>setProjectEditor('new')}/></Suspense>: <div className={`task-area ${selectedTask ? 'has-selection' : ''}`}><section className="work-panel"><div className="task-toolbar">
    <div className="filter-controls">
      <ViewControls project={project} settings={viewSettings} change={taskView.change} />
      <div className="view-status-control"><TaskSelect label="Lọc trạng thái" value={status} choices={[{value:'all',label:'Trạng thái'},...STATUSES.map(s=>({value:s.id,label:s.label}))]} change={setStatus} control icon={<Filter size={14} aria-hidden="true"/>}/></div>
      <label className={`filter-chip completion-filter ${hideDone ? 'is-active' : 'is-neutral'}`}><input type="checkbox" checked={hideDone} onChange={e => setHideDone(e.target.checked)} /><CircleCheck size={14} aria-hidden="true" /><span>Ẩn hoàn thành</span></label>
      {(status !== 'all' || hideDone || query) && <button className="reset-filters" onClick={() => { setStatus('all'); setHideDone(false); setQuery(''); }}><X size={13} aria-hidden="true" />Đặt lại</button>}
    </div>
    <label className="search-box"><Search size={15} aria-hidden="true" /><input ref={searchInput} aria-label="Tìm công việc" value={query} onChange={e => setQuery(e.target.value)} placeholder="Tìm kiếm…" /><kbd>Ctrl K</kbd></label>
    <div id="list-display-controls" className="list-display-controls-host"/>
  </div>
  {taskView.error&&<p className="layout-save-error" role="alert">{taskView.error}</p>}
  {view === 'board' ? <TaskBoard groups={groupedTasks} renderCard={taskCard} create={group=>data.projects.length?setTaskDraft(groupDraft(group)):setProjectEditor('new')} move={moveToGroup} /> : <TaskList format={project?()=>setFormatProject(project):undefined} groupedTasks={groupedTasks} quickDefaults={quickDefaults} key={scopeKey+'|'+viewSettings.group} scopeKey={project ? 'project:' + project.id : 'scope:' + scope} textScale={textScale} setTextScale={setTextScale} tasks={visible} data={data} project={project} selectedId={selectedId} quickStatus={quickTaskStatus} saveQuick={saveQuickTask} closeQuick={() => setQuickTaskStatus(null)} advanced={draft => { setQuickTaskStatus(null); setTaskDraft(draft); }} hideDone={hideDone} filtered={!!query || status !== 'all' || hideDone} open={openDetails} update={updateTask} create={createInGroup} reset={() => { setQuery(''); setStatus('all'); setHideDone(false); }} statusBadge={statusBadge} completeButton={completeButton} priorityBadge={priorityBadge} dueLabel={dueLabel} customValue={(field, value) => <CustomValue field={field} value={value} />} />}<div className="work-footer"><span>{visible.length} / {scopedTasks.length} công việc</span><span aria-live="polite"><i />{storageError ? 'Chưa lưu được' : saving ? 'Đang lưu…' : isDesktop() ? 'Đã lưu trên máy' : 'Mọi thay đổi đã được lưu'}</span></div></section></div>}
  {isDashboard && <footer className="page-footer"><span>KTask <span className="footer-dot">·</span> Không gian để tập trung.</span>{data.demo && <button className="demo-badge" onClick={() => setSettings(true)}>Đang dùng dữ liệu mẫu <ChevronRight size={12} /></button>}</footer>}</main>{!isDashboard && selectedTask && <><aside id="task-detail-panel" className="task-details desktop-details" aria-label="Chi tiết công việc">{detailContent}</aside><PaneResizer label="chi tiết công việc" className="details-pane-boundary" owner={panes.rootRef} property="--detail-pane-width" value={detailWidth} min={300} max={detailMaximum} defaultValue={360} reverse change={width=>{panes.setSize('details',width);setDetailsExpanded(false);}}/></>}</div>{panes.error&&<p className="pane-preference-error" role="status">{panes.error}</p>}
  {mobileDetails && selectedTask && <div className="mobile-detail-modal"><Modal title="Chi tiết công việc" drawer close={() => setMobileDetails(false)}>{detailContent}</Modal></div>}
  {taskDraft && <TaskForm key={taskDraft.id} initial={taskDraft} data={data} close={() => setTaskDraft(null)} save={task => { const exists = data.tasks.some(t => t.id === task.id); setData({ ...data, tasks: exists ? data.tasks.map(t => t.id === task.id ? task : t) : [...data.tasks, task] }); setTaskDraft(null); notify(exists ? 'Đã lưu công việc.' : 'Đã thêm công việc mới.'); }} remove={task => { setData({ ...data, tasks: data.tasks.filter(t => t.id !== task.id) }); setTaskDraft(null); notify('Đã xóa công việc.', () => setData(d => d && d.projects.some(p => p.id === task.projectId) ? { ...d, tasks: [...d.tasks.filter(t => t.id !== task.id), task] } : d)); }} />}
  {projectEditor && <ProjectForm initial={projectEditor === 'new' ? undefined : projectEditor} close={() => setProjectEditor(null)} save={p => { setData({ ...data, projects: data.projects.some(x => x.id === p.id) ? data.projects.map(x => x.id === p.id ? initializeNotebook(p) : x) : [...data.projects, initializeNotebook(p)] }); setProjectEditor(null); if(view!=='docs')navigate(p.id); notify('Đã lưu dự án.'); }} remove={p => { const removedTasks = data.tasks.filter(t => t.projectId === p.id); setData({ ...data, projects: data.projects.filter(x => x.id !== p.id), tasks: data.tasks.filter(t => t.projectId !== p.id) }); setProjectEditor(null); navigate('overview'); notify('Đã xóa dự án.', () => setData(d => d ? { ...d, projects: [...d.projects.filter(x => x.id !== p.id), p], tasks: [...d.tasks, ...removedTasks] } : d)); }} />}
  {fieldProject && <FieldsForm project={fieldProject} colors={data.statusColors} priorityColors={data.priorityColors} close={() => setFieldProject(null)} save={(fields, statusColors, optionRenames, priorityColors) => { setData({ ...data, statusColors, priorityColors, projects: data.projects.map(p => p.id === fieldProject.id ? { ...p, fields, rowRules:(p.rowRules??[]).flatMap(rule=>{if(!rule.field.startsWith('field:'))return [rule];const field=fields.find(f=>'field:'+f.id===rule.field);if(!field)return [];const value=optionRenames[field.id]?.[rule.value]??rule.value;if(field.type==='select'&&!['empty','notEmpty'].includes(rule.operator)&&!field.options.includes(value))return [];return [{...rule,value}];}) } : p), tasks: data.tasks.map(t => t.projectId === fieldProject.id ? { ...t, values: Object.fromEntries(Object.entries(t.values).map(([id, value]) => [id, optionRenames[id]?.[String(value)] ?? value] as [string, Value]).filter(([id, value]) => { const f = fields.find(f => f.id === id); return f && (f.type !== 'select' || f.options.includes(String(value))); })) } : t) }); setFieldProject(null); notify('Đã lưu trường và quy tắc màu.'); }} />}
  {formatProject&&<RowFormattingForm project={formatProject} close={()=>setFormatProject(null)} save={(rowRules:RowRule[])=>{setData(current=>current?{...current,projects:current.projects.map(p=>p.id===formatProject.id?{...p,rowRules}:p)}:current);setFormatProject(null);notify('Đã lưu định dạng màu hàng.');}}/>}
  {settings && <Modal title="Cài đặt & dữ liệu" close={() => setSettings(false)}><div className="form-body"><div className="settings-intro"><HardDrive size={25} /><div><h3>Không gian cá nhân của bạn</h3><p>{isDesktop() ? 'Dữ liệu được lưu trong SQLite trên máy này. Xuất sao lưu để giữ bản dự phòng hoặc chuyển thiết bị.' : 'Dữ liệu được lưu trong trình duyệt trên thiết bị này. Xuất sao lưu để giữ bản dự phòng hoặc chuyển thiết bị.'}</p></div></div>{storagePath && <p className="storage-location"><strong>Vị trí dữ liệu</strong><br /><code>{storagePath}</code></p>}<div className="settings-section"><h3>Màu trạng thái</h3><p className="helper">Màu được áp dụng trên cả List và Board.</p><div className="status-colors">{STATUSES.map(s => <label key={s.id}><input type="color" aria-label={`Màu ${s.label}`} value={data.statusColors[s.id]} onChange={e => setData({ ...data, statusColors: { ...data.statusColors, [s.id]: e.target.value } })} />{s.label}</label>)}</div></div><div className="settings-section"><h3>Màu ưu tiên</h3><p className="helper">Áp dụng cho task, menu và nhóm Board theo ưu tiên.</p><div className="priority-color-settings">{PRIORITIES.map(p=><label key={p.id}><ColorPicker label={`Màu ưu tiên ${p.label}`} value={priorityColor(data,p.id)} change={color=>setData({...data,priorityColors:{...Object.fromEntries(PRIORITIES.map(p=>[p.id,priorityColor(data,p.id)])) as NonNullable<Workspace['priorityColors']>,[p.id]:color}})}/><span>{p.label}</span></label>)}</div></div><div className="settings-section"><h3>Sao lưu & khôi phục</h3><div className="button-row"><button className="button secondary" onClick={exportData}><Download size={16} />Xuất sao lưu</button><button className="button secondary" onClick={() => void pickImport()}><Upload size={16} />Nhập sao lưu</button></div><p className="helper">Tệp JSON bao gồm dự án, công việc, trường và cấu hình màu.</p></div>{data.demo && <div className="settings-section"><h3>Sẵn sàng bắt đầu?</h3><p className="helper">Xóa các dự án và công việc mẫu. Các dự án bạn tự tạo sẽ được giữ lại.</p><button className="button secondary" onClick={async () => { if (!window.confirm('Xóa 3 dự án mẫu và mọi công việc thuộc các dự án đó? Dự án bạn tự tạo sẽ được giữ lại.')) return; const sampleIds = ['website', 'learning', 'personal']; if (!(await download(JSON.stringify(data, null, 2), `ktasks-truoc-xoa-mau-${localDate()}.json`))) return; setData({ ...data, demo: false, projects: data.projects.filter(p => !sampleIds.includes(p.id)), tasks: data.tasks.filter(t => !sampleIds.includes(t.projectId)) }); navigate('overview'); setSettings(false); notify('Đã dọn dữ liệu mẫu và xuất bản sao lưu trước khi xóa.'); }}><RotateCcw size={15} />Dọn dữ liệu mẫu</button></div>}{toast && <p className="inline-notification" role="status">{toast.text}</p>}</div><footer className="form-footer"><button className="button primary push" onClick={() => setSettings(false)}>Xong</button></footer></Modal>}{importElement}
  {toast && !settings && <div className="toast" role="status"><CheckCircle2 size={18} /><span>{toast.text}</span>{toast.undo && <button onClick={() => { toast.undo?.(); setToast(null); }}>Hoàn tác</button>}<button className="icon-button tiny" aria-label="Đóng thông báo" onClick={() => setToast(null)}><X size={15} /></button></div>}</div>;
}
