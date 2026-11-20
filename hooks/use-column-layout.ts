'use client';
import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import { columnStorageKey, columnWidth, normalizeColumnPreferences, orderedColumns, moveColumn, type ColumnDefinition, type ColumnPreferences } from '../lib/column-preferences';

export function useColumnLayout(scope: string, columns: ColumnDefinition[]) {
  const storageKey = columnStorageKey(scope);
  const [preferences, setPreferences] = useState<ColumnPreferences>(() => {
    try { return normalizeColumnPreferences(JSON.parse(localStorage.getItem(storageKey) || 'null')); }
    catch { return { widths: {}, hidden: [] }; }
  });
  const current = useRef(preferences);
  const scrollRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLTableElement>(null);
  const [viewportWidth, setViewportWidth] = useState(0);
  const [resizing, setResizing] = useState('');
  const [error, setError] = useState('');
  const drag = useRef<{ id: string; x: number; widths: Record<string, number>; before: ColumnPreferences } | null>(null);
  useLayoutEffect(() => {
    const element = scrollRef.current;
    if (!element) return;
    const resize = () => setViewportWidth(element.clientWidth);
    resize(); const observer = new ResizeObserver(resize); observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const ordered = orderedColumns(columns, preferences.order);
  const visible = ordered.filter(c => c.id === 'name' || !preferences.hidden.includes(c.id));
  const widths = Object.fromEntries(columns.map(c => [c.id, columnWidth(c, preferences)]));
  if (!Object.hasOwn(preferences.widths, 'name')) widths.name = Math.min(columns.find(c => c.id === 'name')!.max, Math.max(widths.name, viewportWidth - visible.filter(c => c.id !== 'name').reduce((sum, c) => sum + widths[c.id], 0)));
  const totalWidth = visible.reduce((sum, column) => sum + widths[column.id], 0);
  function apply(next: ColumnPreferences, persist: boolean) {
    current.current = next; setPreferences(next);
    if (persist) try { localStorage.setItem(storageKey, JSON.stringify(next)); setError(''); }
    catch { setError('Chưa nhớ được bố cục trên máy. Các thay đổi hiện tại vẫn dùng được.'); }
  }
  function setWidth(id: string, value: number) {
    const column = columns.find(c => c.id === id); if (!column || !Number.isFinite(value)) return;
    const width = Math.round(Math.max(column.min, Math.min(column.max, value)));
    apply({ ...current.current, widths: { ...current.current.widths, ...widths, [id]: width } }, true);
  }
  function toggle(id: string) {
    if (id === 'name') return;
    const hidden = current.current.hidden;
    apply({ ...current.current, hidden: hidden.includes(id) ? hidden.filter(key => key !== id) : [...hidden, id] }, true);
  }
  function start(id: string, event: PointerEvent<HTMLButtonElement>) {
    if (event.button !== 0) return;
    event.preventDefault();
    drag.current = { id, x: event.clientX, widths, before: current.current };
    setResizing(id); event.currentTarget.setPointerCapture(event.pointerId);
  }
  function move(event: PointerEvent<HTMLButtonElement>) {
    const active = drag.current; if (!active) return;
    const column = columns.find(c => c.id === active.id)!;
    const width = Math.round(Math.max(column.min, Math.min(column.max, active.widths[active.id] + event.clientX - active.x)));
    apply({ ...current.current, widths: { ...current.current.widths, ...active.widths, [active.id]: width } }, false);
  }
  function finish(event: PointerEvent<HTMLButtonElement>, cancel = false) {
    const active = drag.current; if (!active) return;
    if (cancel) apply(active.before, false); else apply(current.current, true);
    drag.current = null; setResizing('');
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  }
  function reorder(source: string, target: string) { apply({ ...current.current, order: moveColumn(ordered.map(c => c.id), source, target) }, true); }
  function wrap(id: string) {
    if(!columns.find(c=>c.id===id)?.canWrap)return;
    const wrapped=current.current.wrapped??[];
    apply({...current.current,wrapped:wrapped.includes(id)?wrapped.filter(key=>key!==id):[...wrapped,id]},true);
  }
  return { preferences, widths, ordered, visible, reorder, wrap, totalWidth, resizing, error, scrollRef, tableRef, setWidth, toggle, start, move, finish, reset: () => apply({ widths: {}, hidden: [] }, true) };
}
