import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorkspace, parseWorkspace } from '../lib/model.ts';
test('older workspaces remain valid without icon or subtasks', () => {
  const data = createWorkspace();
  assert.deepEqual(parseWorkspace(data), data);
});
test('subtasks and project icon/color survive JSON backup round-trip', () => {
  const data = createWorkspace();
  data.projects[0].icon = 'globe';
  data.projects[0].color = '#ce4300';
  data.tasks[0].subtasks = [{ id: 'a', title: 'Thiết kế header', done: true }, { id: 'b', title: 'Kiểm tra mobile', done: false }];
  assert.deepEqual(parseWorkspace(JSON.parse(JSON.stringify(data))), data);
});
test('invalid subtask data and icons cannot replace the workspace', () => {
  for (const subtasks of [null, {}, [{ id: 'a', title: '', done: false }], [{ id: 'a', title: 'x', done: 'yes' }], [{ id: 'a', title: 'x', done: true }, { id: 'a', title: 'y', done: false }]]) {
    const data = createWorkspace(); data.tasks[0].subtasks = subtasks;
    assert.throws(() => parseWorkspace(data));
  }
  const data = createWorkspace(); data.projects[0].icon = 'unknown';
  assert.throws(() => parseWorkspace(data));
});
