'use client';
import { useEffect, useState } from 'react';
import { DEFAULT_VIEW, normalizeViewSettings, viewStorageKey, type ViewSettings } from '../lib/task-view';
export function useTaskView(scope: string) {
  const [cache, setCache] = useState<Record<string, ViewSettings>>({});
  const [error, setError] = useState('');
  useEffect(() => {
    let settings = { ...DEFAULT_VIEW };
    try { settings = normalizeViewSettings(JSON.parse(localStorage.getItem(viewStorageKey(scope)) || 'null')); } catch { /* Recover only display preferences. */ }
    setCache(current => current[scope] ? current : { ...current, [scope]: settings });
  }, [scope]);
  const settings = cache[scope] ?? DEFAULT_VIEW;
  function change(patch: Partial<ViewSettings>) {
    const next = { ...settings, ...patch }; setCache(current => ({ ...current, [scope]: next }));
    try { localStorage.setItem(viewStorageKey(scope), JSON.stringify(next)); setError(''); } catch { setError('Chưa nhớ được cách sắp xếp và nhóm trên máy.'); }
  }
  return { settings, change, error };
}
