import { isRichText, type RichTextDocument } from './rich-text.ts';
export type Status = 'inbox' | 'doing' | 'done';
export type Priority = 'high' | 'medium' | 'low';
export type FieldType = 'text' | 'number' | 'date' | 'select' | 'checkbox';
export type Value = string | number | boolean;
export type Rule = { operator: 'eq' | 'contains' | 'gt' | 'lt'; value: string; color: string };
export type Field = { id: string; name: string; type: FieldType; options: string[]; rules: Rule[] };
export const PROJECT_ICONS = ['folder', 'globe', 'briefcase', 'code', 'book', 'home', 'heart', 'target', 'palette', 'rocket', 'bag', 'graduation'] as const;
export type ProjectIconName = typeof PROJECT_ICONS[number];
export type DocSection = { id: string; name: string };
export type ProjectDoc = { id: string; title: string; content: string; createdAt: string; updatedAt: string; sectionId?: string; richText?: RichTextDocument };
export type RowOperator = 'eq' | 'neq' | 'contains' | 'gt' | 'lt' | 'empty' | 'notEmpty';
export type RowRule = { id: string; field: string; operator: RowOperator; value: string; color: string; enabled: boolean };
export type Project = { id: string; name: string; description: string; color: string; icon?: ProjectIconName; fields: Field[]; docs?: ProjectDoc[]; docSections?: DocSection[]; docsInitialized?: boolean; rowRules?: RowRule[] };
export type Subtask = { id: string; title: string; done: boolean };
export type Task = { id: string; projectId: string; title: string; description: string; status: Status; priority: Priority; due: string; values: Record<string, Value>; createdAt: string; subtasks?: Subtask[] };
export type Workspace = { version: 1; projects: Project[]; tasks: Task[]; statusColors: Record<Status, string>; priorityColors?: Record<Priority, string>; demo: boolean };
export const STORAGE_KEY = 'mynote.workspace.v1';
export const STATUSES: { id: Status; label: string }[] = [{ id: 'inbox', label: 'Tiếp nhận' }, { id: 'doing', label: 'Đang làm' }, { id: 'done', label: 'Hoàn thành' }];
export const PRIORITIES: { id: Priority; label: string; color: string }[] = [{ id: 'high', label: 'Cao', color: '#b7493d' }, { id: 'medium', label: 'Trung bình', color: '#967122' }, { id: 'low', label: 'Thấp', color: '#687780' }];
export function priorityColor(data: Workspace, id: Priority) { return data.priorityColors?.[id] ?? PRIORITIES.find(p => p.id === id)!.color; }
export const PALETTE = ['#63716c', '#3478c7', '#278265', '#a47023', '#ae557c', '#805bc2', '#c05446'];
export const FIELD_TYPES: Record<FieldType, string> = { text: 'Văn bản', number: 'Số', date: 'Ngày', select: 'Dropdown', checkbox: 'Checkbox' };
export function uid() { return globalThis.crypto.randomUUID(); }
export function localDate(date = new Date()) { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`; }
export function relativeDate(offset: number) { const d = new Date(); d.setDate(d.getDate() + offset); return localDate(d); }
export function isOverdue(task: Task, today = localDate()) { return !!task.due && task.due < today && task.status !== 'done'; }
export function dateLabel(date: string) { return date ? new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit' }).format(new Date(date + 'T12:00:00')) : 'Chưa đặt hạn'; }
export function stats(tasks: Task[], today = localDate()) { return { total: tasks.length, doing: tasks.filter(t => t.status === 'doing').length, done: tasks.filter(t => t.status === 'done').length, overdue: tasks.filter(t => isOverdue(t, today)).length }; }
export function filterTasks(tasks: Task[], options: { project?: string; query?: string; status?: string; hideDone?: boolean; todayOnly?: boolean; sort?: string; today?: string }) {
  const today = options.today ?? localDate();
  const q = (options.query ?? '').trim().toLocaleLowerCase('vi');
  const rank: Record<Priority, number> = { high: 0, medium: 1, low: 2 };
  return tasks.filter(t => (!options.project || t.projectId === options.project) && (!q || `${t.title} ${t.description}`.toLocaleLowerCase('vi').includes(q)) && (!options.status || options.status === 'all' || t.status === options.status) && (!options.hideDone || t.status !== 'done') && (!options.todayOnly || (t.due !== '' && t.due <= today && t.status !== 'done'))).sort((a, b) => options.sort === 'priority' ? rank[a.priority] - rank[b.priority] : options.sort === 'title' ? a.title.localeCompare(b.title, 'vi') : options.sort === 'created' ? b.createdAt.localeCompare(a.createdAt) : (a.due || '9999').localeCompare(b.due || '9999'));
}
export function ruleColor(field: Field, value: Value | undefined) {
  if (value === undefined || value === '') return undefined;
  return field.rules.find(r => {
    const input = String(value);
    if (r.operator === 'eq') return input === r.value;
    if (r.operator === 'contains') return input.toLocaleLowerCase('vi').includes(r.value.toLocaleLowerCase('vi'));
    if (field.type === 'number') return r.operator === 'gt' ? Number(input) > Number(r.value) : Number(input) < Number(r.value);
    return r.operator === 'gt' ? input > r.value : input < r.value;
  })?.color;
}
export function createWorkspace(): Workspace {
  const projects: Project[] = [
    { id: 'website', name: 'Website cá nhân', description: 'Một không gian riêng để chia sẻ những điều mình làm.', color: '#278265', fields: [{ id: 'category', name: 'Hạng mục', type: 'select', options: ['Thiết kế', 'Phát triển', 'Nội dung'], rules: [{ operator: 'eq', value: 'Thiết kế', color: '#805bc2' }, { operator: 'eq', value: 'Phát triển', color: '#3478c7' }, { operator: 'eq', value: 'Nội dung', color: '#a47023' }] }] },
    { id: 'learning', name: 'Học tập & phát triển', description: 'Mỗi ngày tiến thêm một chút.', color: '#805bc2', fields: [] },
    { id: 'personal', name: 'Kế hoạch cá nhân', description: 'Dành thời gian cho những điều quan trọng.', color: '#c18a36', fields: [] },
  ];
  const rows: [string, string, Status, Priority, number, string?][] = [
    ['website', 'Hoàn thiện giao diện trang chủ', 'doing', 'high', 0, 'Thiết kế'],
    ['website', 'Xây dựng thư viện thành phần giao diện', 'doing', 'medium', 2, 'Phát triển'],
    ['website', 'Viết nội dung giới thiệu bản thân', 'inbox', 'medium', 3, 'Nội dung'],
    ['website', 'Tối ưu hiển thị trên điện thoại', 'inbox', 'high', 5, 'Phát triển'],
    ['website', 'Lên ý tưởng và chọn bảng màu', 'done', 'medium', -2, 'Thiết kế'],
    ['website', 'Phác thảo cấu trúc website', 'done', 'low', -3, 'Thiết kế'],
    ['learning', 'Hoàn thành bài thực hành TypeScript', 'doing', 'high', -1],
    ['learning', 'Đọc 20 trang sách mỗi ngày', 'inbox', 'low', 0],
    ['learning', 'Tổng hợp ghi chú tuần này', 'inbox', 'medium', 4],
    ['learning', 'Lập kế hoạch học tập tháng này', 'done', 'medium', -4],
    ['personal', 'Sắp xếp lại không gian làm việc', 'inbox', 'low', 2],
    ['personal', 'Lên lịch tập luyện trong tuần', 'done', 'medium', -1],
  ];
  return { version: 1, projects, tasks: rows.map<Task>(([projectId, title, status, priority, offset, category], index) => ({ id: `sample-${index}`, projectId, title, status, priority, due: relativeDate(offset), description: '', values: (category ? { category } : {}) as Record<string, Value>, createdAt: new Date(Date.now() - index * 1000).toISOString() })), statusColors: { inbox: '#94a3b8', doing: '#2563eb', done: '#15803d' }, demo: true };
}
function record(value: unknown): value is Record<string, unknown> { return !!value && typeof value === 'object' && !Array.isArray(value); }
function validDate(value: unknown): value is string { return typeof value === 'string' && (value === '' || (/^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value)); }
function color(value: unknown): value is string { return typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value); }
function text(value: unknown, max = 10000): value is string { return typeof value === 'string' && value.length <= max; }
export function parseWorkspace(input: unknown): Workspace {
  const fail = () => { throw new Error('Bản sao lưu không đúng định dạng KTask hoặc chứa dữ liệu không hợp lệ.'); };
  if (!record(input) || input.version !== 1 || !Array.isArray(input.projects) || !Array.isArray(input.tasks) || !record(input.statusColors) || typeof input.demo !== 'boolean') return fail();
  if (input.projects.length > 500 || input.tasks.length > 50000 || !STATUSES.every(s => color((input.statusColors as Record<string, unknown>)[s.id]))) return fail();
  if (input.priorityColors !== undefined && (!record(input.priorityColors) || !PRIORITIES.every(p => color((input.priorityColors as Record<string, unknown>)[p.id])))) return fail();
  const projectIds = new Set<string>();
  const projects = input.projects;
  for (const p of projects) {
    if (!record(p) || !text(p.id, 100) || !p.id || projectIds.has(p.id) || !text(p.name, 120) || !p.name.trim() || !text(p.description) || !color(p.color) || !Array.isArray(p.fields) || p.fields.length > 50) return fail();
    if (p.icon !== undefined && !PROJECT_ICONS.includes(p.icon as ProjectIconName)) return fail();
    projectIds.add(p.id);
    const fieldIds = new Set<string>();
    for (const f of p.fields) {
      if (!record(f) || !text(f.id, 100) || !f.id || ['__proto__', 'constructor', 'prototype'].includes(f.id) || fieldIds.has(f.id) || !text(f.name, 80) || !f.name.trim() || !Object.hasOwn(FIELD_TYPES, String(f.type)) || !Array.isArray(f.options) || f.options.length > 100 || !f.options.every(o => text(o, 100) && o.trim()) || new Set(f.options).size !== f.options.length || !Array.isArray(f.rules) || f.rules.length > 100) return fail();
      if (f.type === 'select' && f.options.length === 0) return fail();
      fieldIds.add(f.id);
      for (const r of f.rules) if (!record(r) || !['eq', 'contains', 'gt', 'lt'].includes(String(r.operator)) || !text(r.value, 100) || !color(r.color)) return fail();
    }
    const sectionIds = new Set<string>();
    if (p.docSections !== undefined) {
      if (!Array.isArray(p.docSections) || p.docSections.length > 100) return fail();
      for (const section of p.docSections) {
        if (!record(section) || !text(section.id,100) || !section.id || sectionIds.has(section.id) || !text(section.name,100) || !section.name.trim()) return fail();
        sectionIds.add(section.id);
      }
    }
    if (p.docsInitialized !== undefined && typeof p.docsInitialized !== 'boolean') return fail();
    if (p.docs !== undefined) {
      if (!Array.isArray(p.docs) || p.docs.length > 200) return fail();
      const docIds = new Set<string>();
      for (const doc of p.docs) {
        if (!record(doc) || !text(doc.id,100) || !doc.id || docIds.has(doc.id) || !text(doc.title,200) || !text(doc.content,100000) || !text(doc.createdAt,40) || !text(doc.updatedAt,40) || Number.isNaN(Date.parse(doc.createdAt)) || Number.isNaN(Date.parse(doc.updatedAt))) return fail();
        if (doc.sectionId !== undefined && (typeof doc.sectionId !== 'string' || !sectionIds.has(doc.sectionId))) return fail();
        if (doc.richText !== undefined && !isRichText(doc.richText)) return fail();
        docIds.add(doc.id);
      }
    }
    if (p.rowRules !== undefined) {
      if (!Array.isArray(p.rowRules) || p.rowRules.length > 50) return fail();
      const ruleIds = new Set<string>();
      for (const rule of p.rowRules) {
        if (!record(rule) || !text(rule.id,100) || !rule.id || ruleIds.has(rule.id) || !text(rule.field,110) || !text(rule.value,1000) || !color(rule.color) || typeof rule.enabled !== 'boolean') return fail();
        const field = p.fields.find((f: Field) => 'field:'+f.id === rule.field);
        const kind = field?.type ?? (rule.field === 'name' ? 'text' : rule.field === 'due' ? 'date' : ['status','priority'].includes(String(rule.field)) ? 'select' : undefined);
        const allowed = ['eq','neq','empty','notEmpty',...(kind === 'text' ? ['contains'] : kind === 'number' || kind === 'date' ? ['gt','lt'] : [])];
        if (!kind || !allowed.includes(String(rule.operator))) return fail();
        if (!['empty','notEmpty'].includes(String(rule.operator))) {
          if (kind === 'checkbox' && !['true','false'].includes(rule.value)) return fail();
          if (kind === 'number' && (!rule.value.trim() || !Number.isFinite(Number(rule.value)))) return fail();
          if (kind === 'date' && (!rule.value || !validDate(rule.value))) return fail();
          const options = field?.type === 'select' ? field.options : rule.field === 'status' ? STATUSES.map(s=>s.id) : rule.field === 'priority' ? PRIORITIES.map(v=>v.id) : undefined;
          if (options && !options.includes(rule.value)) return fail();
        }
        ruleIds.add(rule.id);
      }
    }
  }
  const taskIds = new Set<string>();
  for (const t of input.tasks) {
    if (!record(t) || !text(t.id, 100) || !t.id || taskIds.has(t.id) || !projectIds.has(String(t.projectId)) || !text(t.title, 300) || !t.title.trim() || !text(t.description) || !STATUSES.some(s => s.id === t.status) || !PRIORITIES.some(p => p.id === t.priority) || !validDate(t.due) || !record(t.values) || !text(t.createdAt, 40) || Number.isNaN(Date.parse(t.createdAt))) return fail();
    if (t.subtasks !== undefined) {
      if (!Array.isArray(t.subtasks) || t.subtasks.length > 500) return fail();
      const ids = new Set<string>();
      for (const s of t.subtasks) {
        if (!record(s) || !text(s.id, 100) || !s.id || ids.has(s.id) || !text(s.title, 300) || !s.title.trim() || typeof s.done !== 'boolean') return fail();
        ids.add(s.id);
      }
    }
    taskIds.add(t.id);
    const project = projects.find(p => p.id === t.projectId);
    for (const [key, value] of Object.entries(t.values)) {
      const field = project.fields.find((f: Field) => f.id === key);
      if (!field || !['string', 'number', 'boolean'].includes(typeof value)) return fail();
      if (value === '') continue;
      if (field.type === 'number' ? typeof value !== 'number' || !Number.isFinite(value) : field.type === 'checkbox' ? typeof value !== 'boolean' : field.type === 'date' ? !validDate(value) : field.type === 'select' ? !field.options.includes(value) : !text(value)) return fail();
    }
  }
  return structuredClone(input) as Workspace;
}
