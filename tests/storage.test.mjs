import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorkspace } from '../lib/model.ts';
import { WorkspaceRepository } from '../lib/workspace-storage.ts';

test('serializes slow writes, preserving newest edits and revision ordering', async () => {
  let persisted = null; let revision = 0; const writes = [];
  const repository = new WorkspaceRepository({ read: async () => ({ json: null, revision, databasePath: 'test.sqlite3' }), write: async (json, expected) => { await new Promise(r => setTimeout(r, 8)); assert.equal(expected, revision); persisted = json; writes.push(expected); return ++revision; } });
  const { data } = await repository.load();
  const first = structuredClone(data); first.projects[0].name = 'First';
  const latest = structuredClone(data); latest.projects[0].name = 'Latest';
  await Promise.all([repository.save(first), repository.save(latest)]);
  await repository.flush();
  assert.equal(JSON.parse(persisted).projects[0].name, 'Latest');
  assert.deepEqual(writes, [0,1]);
});
test('failed writes stay observable and a later retry can recover', async () => {
  let shouldFail = true; let persisted = null;
  const repository = new WorkspaceRepository({ read: async () => ({ json: null, revision: 0, databasePath: '' }), write: async json => { if (shouldFail) throw new Error('disk full'); persisted = json; return 1; } });
  const { data } = await repository.load();
  await assert.rejects(repository.save(data), /disk full/);
  await assert.rejects(repository.flush(), /disk full/);
  shouldFail = false;
  await repository.save(data); await repository.flush();
  assert.deepEqual(JSON.parse(persisted), data);
});
test('invalid existing JSON remains available for rescue export and is not replaced', async () => {
  let writes = 0;
  const repository = new WorkspaceRepository({ read: async () => ({ json: '{broken', revision: 7, databasePath: 'test.sqlite3' }), write: async () => { writes++; return 8; } });
  await assert.rejects(repository.load());
  assert.equal(repository.rawSnapshot, '{broken');
  assert.equal(writes, 0);
});
test('native round-trip keeps icon, colors, fields and subtasks', async () => {
  const data = createWorkspace(); data.projects[0].icon = 'rocket'; data.tasks[0].subtasks = [{ id: 'one', title: 'Offline', done: true }];
  const json = JSON.stringify(data);
  const repository = new WorkspaceRepository({ read: async () => ({ json, revision: 6, databasePath: 'test.sqlite3' }), write: async (_json, revision) => { assert.equal(revision,6);return 7; } });
  const loaded = await repository.load(); assert.deepEqual(loaded.data,data); assert.equal(loaded.path,'test.sqlite3');
  assert.equal(await repository.save(loaded.data),json);
});
