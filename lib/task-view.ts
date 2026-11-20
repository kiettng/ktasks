import { STATUSES, PRIORITIES, priorityColor, ruleColor, dateLabel, type Workspace, type Project, type Task, type Value } from './model.ts';

export type ViewSettings = { sort: string; direction: 'asc' | 'desc'; group: string };
export const DEFAULT_VIEW: ViewSettings = { sort: 'due', direction: 'asc', group: 'status' };
export function viewStorageKey(scope: string) { return 'mynote.view.v1.' + encodeURIComponent(scope); }
export function normalizeViewSettings(input: unknown): ViewSettings {
  if (!input || typeof input !== 'object') return { ...DEFAULT_VIEW };
  const value = input as Partial<ViewSettings>;
  const valid = (key: unknown): key is string => typeof key === 'string' && /^(name|status|priority|due|project|created|none|field:.{1,100})$/.test(key);
  return { sort: valid(value.sort) ? value.sort : 'due', direction: value.direction === 'desc' ? 'desc' : 'asc', group: valid(value.group) ? value.group : 'status' };
}
export function viewFields(project?: Project) {
  return [{ value: 'name', label: 'Tên công việc' }, { value: 'status', label: 'Trạng thái' }, { value: 'priority', label: 'Ưu tiên' }, { value: 'due', label: 'Hạn hoàn thành' }, { value: 'project', label: 'Dự án' }, { value: 'created', label: 'Ngày tạo' }, ...(project?.fields ?? []).map(f => ({ value: 'field:' + f.id, label: f.name }))];
}
export function groupingFields(project?: Project) { return [{ value: 'none', label: 'Không nhóm' }, ...viewFields(project).filter(f => f.value !== 'name' && f.value !== 'created')]; }
function fieldValue(task: Task, key: string, data: Workspace): Value | undefined {
  if (key === 'name') return task.title;
  if (key === 'project') return data.projects.find(p => p.id === task.projectId)?.name;
  if (key.startsWith('field:')) return task.values[key.slice(6)];
  return task[key as 'due' | 'createdAt' | 'status' | 'priority'] ?? (key === 'created' ? task.createdAt : undefined);
}
export function sortTasks(tasks: Task[], key: string, direction: 'asc' | 'desc', data: Workspace) {
  const collator = new Intl.Collator('vi', { numeric: true, sensitivity: 'base' });
  const rank = key === 'priority' ? PRIORITIES.map(p => p.id) : key === 'status' ? STATUSES.map(s => s.id) : null;
  return tasks.map((task, index) => ({ task, index })).sort((a, b) => {
    const x = fieldValue(a.task, key, data), y = fieldValue(b.task, key, data);
    const emptyX = x === undefined || x === '', emptyY = y === undefined || y === '';
    if (emptyX || emptyY) return emptyX === emptyY ? a.index - b.index : emptyX ? 1 : -1;
    const comparison = rank ? rank.indexOf(String(x) as never) - rank.indexOf(String(y) as never) : typeof x === 'number' && typeof y === 'number' ? x - y : typeof x === 'boolean' && typeof y === 'boolean' ? Number(x) - Number(y) : collator.compare(String(x), String(y));
    return comparison * (direction === 'desc' ? -1 : 1) || a.index - b.index;
  }).map(row => row.task);
}
export interface TaskGroup { id: string; label: string; color: string; value?: Value; tasks: Task[] }
export function taskGroups(tasks: Task[], data: Workspace, key: string, project?: Project): TaskGroup[] {
  if (key === 'none') return [{ id: 'all', label: 'Tất cả công việc', color: '#7c3aed', tasks }];
  const field = project?.fields.find(f => 'field:' + f.id === key);
  const getValue = (task: Task): Value | undefined => key === 'project' ? task.projectId : key.startsWith('field:') ? task.values[key.slice(6)] : task[key as 'status' | 'priority' | 'due'];
  const choices: { value: Value | undefined; label: string; color: string }[] = key === 'status' ? STATUSES.map(s => ({ value: s.id, label: s.label, color: data.statusColors[s.id] })) : key === 'priority' ? PRIORITIES.map(p => ({ value: p.id, label: p.label, color: priorityColor(data, p.id) })) : key === 'project' ? data.projects.map(p => ({ value: p.id, label: p.name, color: p.color })) : field?.type === 'select' ? field.options.map(value => ({ value, label: value, color: ruleColor(field, value) ?? '#64748b' })) : [];
  if (field?.type === 'checkbox') for (const value of [true, false]) choices.push({ value, label: value ? 'Có' : 'Không', color: ruleColor(field, value) ?? '#64748b' });
  if (key === 'due' || field && !['select', 'checkbox'].includes(field.type)) {
    const values = [...new Set(tasks.map(getValue).filter(v => v !== undefined && v !== ''))];
    values.sort((a,b) => typeof a === 'number' && typeof b === 'number' ? a-b : String(a).localeCompare(String(b),'vi',{numeric:true}));
    for (const value of values) choices.push({ value, label: key === 'due' || field?.type === 'date' ? dateLabel(String(value)) + '/' + String(value).slice(0,4) : String(value), color: field ? ruleColor(field, value) ?? '#64748b' : '#64748b' });
  }
  if (key === 'due' || field) choices.push({ value: undefined, label: 'Chưa chọn', color: '#94a3b8' });
  const groups = choices.map(choice => ({ ...choice, id: JSON.stringify([key, choice.value ?? null]), tasks: [] as Task[] }));
  const byValue = new Map(groups.map(group => [JSON.stringify(group.value ?? null), group]));
  for (const task of tasks) { const value=getValue(task); byValue.get(JSON.stringify(value === '' ? null : value ?? null))?.tasks.push(task); }
  return groups;
}
/** Changing a project keeps values only when the destination has a compatible field. */
export function groupPatch(task: Task, key: string, value: Value | undefined, data: Workspace, project?: Project): Partial<Task> {
  if (key === 'status') return { status: value as Task['status'] };
  if (key === 'priority') return { priority: value as Task['priority'] };
  if (key === 'due') return { due: String(value ?? '') };
  if (key === 'project') {
    const source=data.projects.find(p=>p.id===task.projectId), target=data.projects.find(p=>p.id===value);
    if (!target) return {};
    const values=Object.fromEntries(Object.entries(task.values).filter(([id,v])=>{ const a=source?.fields.find(f=>f.id===id), b=target.fields.find(f=>f.id===id); return a && b && a.type===b.type && (b.type!=='select'||v===''||b.options.includes(String(v))); }));
    return { projectId: target.id, values };
  }
  if (key.startsWith('field:') && project?.fields.some(f=>'field:'+f.id===key)) {
    const values={...task.values}; if (value === undefined) delete values[key.slice(6)]; else values[key.slice(6)]=value;
    return { values };
  }
  return {};
}
