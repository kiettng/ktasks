'use client';
import { useEffect, useRef, useState } from 'react';
import { normalizePaneSizes, paneDefaults, PANE_LIMITS, PANE_STORAGE_KEY, type PaneId, type PaneSizes } from '../lib/pane-layout';

export function usePaneLayout() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [viewport, setViewport] = useState(() => typeof window === 'undefined' ? 1400 : window.innerWidth);
  const [preferences, setPreferences] = useState<PaneSizes>(() => {
    try { return normalizePaneSizes(JSON.parse(localStorage.getItem(PANE_STORAGE_KEY) ?? 'null')); } catch { return {}; }
  });
  const current = useRef(preferences);
  const [error, setError] = useState('');
  useEffect(() => {
    const resize = () => setViewport(window.innerWidth);
    window.addEventListener('resize', resize);
    const synchronize = (event: StorageEvent) => {
      if (event.key !== PANE_STORAGE_KEY) return;
      try { const next = normalizePaneSizes(JSON.parse(event.newValue ?? 'null')); current.current = next; setPreferences(next); } catch { /* Ignore malformed changes from another window. */ }
    };
    window.addEventListener('storage', synchronize);
    return () => { window.removeEventListener('resize', resize); window.removeEventListener('storage', synchronize); };
  }, []);
  const defaults = paneDefaults(viewport);
  const sizes = { ...defaults, ...preferences };
  function setSizes(patch: PaneSizes) {
    const next = normalizePaneSizes({ ...current.current, ...patch });
    current.current = next; setPreferences(next);
    try { localStorage.setItem(PANE_STORAGE_KEY, JSON.stringify(next)); setError(''); }
    catch { setError('Chưa nhớ được kích thước trên máy. Bố cục hiện tại vẫn dùng được.'); }
  }
  function setSize(id: PaneId, width: number) { setSizes({ [id]:width }); }
  return { rootRef, sizes, defaults, viewport, limits: PANE_LIMITS, setSize, setSizes, error };
}
export type PaneLayout = ReturnType<typeof usePaneLayout>;
