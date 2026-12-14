import { createWorkspace, parseWorkspace, STORAGE_KEY, type Workspace } from './model.ts';
import { MAX_WORKSPACE_BYTES } from './rich-text.ts';
export interface StoredSnapshot { json: string | null; revision: number; databasePath: string }
export interface WorkspaceDriver {
  read(): Promise<StoredSnapshot>;
  write(json: string, revision: number): Promise<number>;
}
export function isDesktop() { return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window; }
export async function nativeCommand<T>(command: string, args?: Record<string, unknown>): Promise<T> {
  const { invoke } = await import('@tauri-apps/api/core');
  return invoke<T>(command, args);
}
export class WorkspaceRepository {
  private revision = 0;
  private tail: Promise<unknown> = Promise.resolve();
  private loading: Promise<{ data: Workspace; path: string }> | null = null;
  rawSnapshot = '';
  private driver: WorkspaceDriver;
  constructor(driver: WorkspaceDriver) { this.driver = driver; }
  load() {
    if (!this.loading) this.loading = this.driver.read().then(snapshot => {
      this.revision = snapshot.revision;
      this.rawSnapshot = snapshot.json ?? '';
      return { data: snapshot.json ? parseWorkspace(JSON.parse(snapshot.json)) : createWorkspace(), path: snapshot.databasePath };
    });
    return this.loading.then(async initial => {
      // A remounted view must not overwrite newer queued edits with the first loaded snapshot.
      await this.tail.catch(() => {});
      return { data: this.rawSnapshot ? parseWorkspace(JSON.parse(this.rawSnapshot)) : initial.data, path: initial.path };
    });
  }
  save(data: Workspace): Promise<string> {
    let json: string;
    try {
      json = JSON.stringify(parseWorkspace(data));
      if (new TextEncoder().encode(json).length > MAX_WORKSPACE_BYTES) throw new Error('Dữ liệu vượt quá 15 MB. Hãy giảm số ảnh hoặc trang ghi chú.');
    } catch (error) {
      // Validation failures must also block native close until a valid retry succeeds.
      const failure = this.tail.catch(() => {}).then(() => { throw error; });
      this.tail = failure;
      return failure;
    }
    const operation = this.tail.catch(() => {}).then(async () => {
      this.revision = await this.driver.write(json, this.revision);
      this.rawSnapshot = json;
      return json;
    });
    this.tail = operation;
    return operation;
  }
  async flush() { await this.tail; }
}
let repository: WorkspaceRepository | undefined;
export function workspaceRepository() {
  if (!repository) {
    const desktop = isDesktop();
    repository = new WorkspaceRepository(desktop ? {
      read: () => nativeCommand<StoredSnapshot>('read_workspace'),
      write: (json, expectedRevision) => nativeCommand<number>('save_workspace', { json, expectedRevision }),
    } : {
      read: async () => ({ json: localStorage.getItem(STORAGE_KEY), revision: 0, databasePath: '' }),
      write: async (json, revision) => { localStorage.setItem(STORAGE_KEY, json); return revision + 1; },
    });
  }
  return repository;
}
export async function saveBackup(json: string, filename: string): Promise<boolean> {
  if (isDesktop()) return (await nativeCommand<string | null>('export_backup', { json, suggestedName: filename })) !== null;
  const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
  const anchor = document.createElement('a'); anchor.href = url; anchor.download = filename; anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}
export async function chooseBackup() { return nativeCommand<string | null>('import_backup'); }
