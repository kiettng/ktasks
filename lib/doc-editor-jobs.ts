// Native close waits for an image decode/paste already started by the user.
const pending = new Set<Promise<unknown>>();
export function trackDocJob<T>(operation: Promise<T>): Promise<T> {
  pending.add(operation);
  void operation.finally(() => pending.delete(operation)).catch(() => {});
  return operation;
}
export async function flushDocJobs() { while (pending.size) await Promise.allSettled([...pending]); }
