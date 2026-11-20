import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorkspace, parseWorkspace, filterTasks, isOverdue, ruleColor, stats, localDate } from '../lib/model.ts';

test('backups round-trip all projects, tasks, custom fields and colors', () => {
  const original = createWorkspace();
  const copy = parseWorkspace(JSON.parse(JSON.stringify(original)));
  assert.deepEqual(copy, original);
  copy.projects[0].name = 'Changed';
  assert.notEqual(copy.projects[0].name, original.projects[0].name);
});
test('overdue excludes completed work, undated work, and work due today', () => {
  const task = createWorkspace().tasks[0];
  assert.equal(isOverdue({ ...task, due: '2026-11-08', status: 'inbox' }, '2026-11-09'), true);
  for (const patch of [{ due: '' }, { due: '2026-11-09' }, { due: '2026-11-08', status: 'done' }]) assert.equal(isOverdue({ ...task, ...patch }, '2026-11-09'), false);
});
test('search combines project, status and completion filters without mutating data', () => {
  const { tasks } = createWorkspace();
  const original = JSON.stringify(tasks);
  const result = filterTasks(tasks, { project: 'website', query: 'GIAO DIỆN', status: 'doing', hideDone: true });
  assert.equal(result.length, 2);
  assert(result.every(t => t.projectId === 'website' && t.status === 'doing'));
  assert.equal(JSON.stringify(tasks), original);
  assert.equal(filterTasks(tasks, { status: 'done', hideDone: true }).length, 0);
});
test('today includes overdue pending tasks but excludes completed and future tasks', () => {
  const base = createWorkspace().tasks[0];
  const tasks = [{ ...base, id: 'old', due: '2026-11-08' }, { ...base, id: 'now', due: '2026-11-09' }, { ...base, id: 'future', due: '2026-11-10' }, { ...base, id: 'done', due: '2026-11-08', status: 'done' }];
  assert.deepEqual(filterTasks(tasks, { todayOnly: true, today: '2026-11-09' }).map(t => t.id), ['old', 'now']);
  assert.deepEqual(stats(tasks, '2026-11-09'), { total: 4, doing: 3, done: 1, overdue: 1 });
});
test('conditional colors compare numbers numerically, check false/zero, and use first match', () => {
  const field = { id: 'estimate', name: 'Giờ', type: 'number', options: [], rules: [{ operator: 'gt', value: '9', color: '#ff0000' }, { operator: 'eq', value: '0', color: '#00ff00' }] };
  assert.equal(ruleColor(field, 10), '#ff0000');
  assert.equal(ruleColor(field, 0), '#00ff00');
  assert.equal(ruleColor(field, ''), undefined);
  assert.equal(ruleColor({ ...field, type: 'checkbox', rules: [{ operator: 'eq', value: 'false', color: '#0000ff' }] }, false), '#0000ff');
  assert.equal(ruleColor({ ...field, type: 'text', rules: [{ operator: 'contains', value: 'thiết kế', color: '#ff0000' }, { operator: 'eq', value: 'THIẾT KẾ', color: '#0000ff' }] }, 'THIẾT KẾ'), '#ff0000');
});
test('dates sort with missing dates last; priority sorts high first', () => {
  const base = createWorkspace().tasks[0];
  const tasks = [{ ...base, id: 'no', due: '', priority: 'low' }, { ...base, id: 'later', due: '2026-11-10', priority: 'high' }, { ...base, id: 'first', due: '2026-11-09', priority: 'medium' }];
  assert.deepEqual(filterTasks(tasks, {}).map(t => t.id), ['first', 'later', 'no']);
  assert.deepEqual(filterTasks(tasks, { sort: 'priority' }).map(t => t.id), ['later', 'first', 'no']);
});
test('invalid backups are rejected before replacing the workspace', () => {
  const changes = [d => d.tasks[0].projectId = 'missing', d => d.tasks[0].status = 'unknown', d => d.tasks[0].due = '2026-02-31', d => d.tasks.push(d.tasks[0]), d => d.projects[0].fields[0].id = '__proto__', d => d.projects[0].fields[0].type = 'constructor', d => d.tasks[0].values.category = 'Unknown', d => d.statusColors.done = 'url(evil)', d => d.tasks[0].title = '', d => d.projects[0].fields[0].rules[0].operator = 'script'];
  for (const change of changes) { const data = createWorkspace(); change(data); assert.throws(() => parseWorkspace(data)); }
});
test('empty personal workspace and local date are valid', () => {
  const empty = { ...createWorkspace(), projects: [], tasks: [], demo: false };
  assert.deepEqual(parseWorkspace(empty), empty);
  assert.deepEqual(stats([]), { total: 0, doing: 0, done: 0, overdue: 0 });
  assert.equal(localDate(new Date(2026, 10, 9, 23, 59)), '2026-11-09');
});
