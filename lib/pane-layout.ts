export type PaneId = 'sidebar' | 'details' | 'notebooks' | 'pages';
export type PaneSizes = Partial<Record<PaneId, number>>;
export const PANE_STORAGE_KEY = 'ktask.panes.v1';
export const PANE_LIMITS = {
  sidebar: { min: 180, max: 360 }, details: { min: 300, max: 800 },
  notebooks: { min: 150, max: 360 }, pages: { min: 140, max: 400 },
} as const;
export function paneDefaults(viewport: number): Record<PaneId, number> {
  return { sidebar: viewport < 1400 ? 220 : 240, details: 360, notebooks: viewport >= 1600 ? 205 : viewport < 1400 ? 170 : 195, pages: viewport >= 1600 ? 225 : viewport < 1400 ? 180 : 210 };
}
export function boundedWidth(value: number, min: number, max: number) {
  return Math.round(Math.max(min, Math.min(Math.max(min, max), Number.isFinite(value) ? value : min)));
}
export function normalizePaneSizes(value: unknown): PaneSizes {
  const result: PaneSizes = {};
  if (!value || typeof value !== 'object' || Array.isArray(value)) return result;
  for (const id of Object.keys(PANE_LIMITS) as PaneId[]) {
    const width = (value as Record<string, unknown>)[id];
    if (typeof width === 'number' && Number.isFinite(width)) result[id] = boundedWidth(width, PANE_LIMITS[id].min, PANE_LIMITS[id].max);
  }
  return result;
}
/** Preserve preferred widths on disk; fit the displayed panes when a window narrows. */
export function fitNotebookPanes(available: number, preferredTree: number, preferredPages: number, treeVisible: boolean) {
  const width = Math.max(0, Math.floor(available));
  const editor = Math.min(width, Math.min(320, Math.max(220, width - (treeVisible ? 290 : 140))));
  const budget = Math.max(0, width - editor);
  if (!treeVisible) return { tree: 0, pages: Math.min(preferredPages, budget), editor, treeMax: 0, pagesMax: budget };
  const treeMin = Math.min(150, Math.max(0, budget - 140)), pagesMin = Math.min(140, Math.max(0, budget - treeMin));
  const extra = Math.max(0, budget - treeMin - pagesMin);
  const wantedTree = Math.max(0, preferredTree - treeMin), wantedPages = Math.max(0, preferredPages - pagesMin);
  const ratio = wantedTree + wantedPages > 0 ? Math.min(1, extra / (wantedTree + wantedPages)) : 0;
  const tree = Math.floor(treeMin + wantedTree * ratio), pages = Math.floor(pagesMin + wantedPages * ratio);
  return { tree, pages, editor, treeMax: Math.max(tree, Math.min(360, budget - pages)), pagesMax: Math.max(pages, Math.min(400, budget - tree)) };
}
