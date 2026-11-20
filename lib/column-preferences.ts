export type TextScale = 'small' | 'medium' | 'large';
export interface ColumnDefinition { id: string; label: string; width: number; min: number; max: number; canWrap?: boolean }
export interface ColumnPreferences { widths: Record<string, number>; hidden: string[]; order?: string[]; wrapped?: string[] }
export function columnStorageKey(scope: string) { return `mynote.columns.v1.${encodeURIComponent(scope)}`; }
export function normalizeColumnPreferences(value: unknown): ColumnPreferences {
  const blank: ColumnPreferences = { widths: {}, hidden: [] };
  if (!value || typeof value !== 'object' || Array.isArray(value)) return blank;
  const candidate = value as Partial<ColumnPreferences>;
  const validKey = (id: string) => /^(name|status|priority|due|project|field:.{1,100})$/.test(id);
  if (candidate.widths && typeof candidate.widths === 'object' && !Array.isArray(candidate.widths)) {
    blank.widths = Object.fromEntries(Object.entries(candidate.widths).slice(0, 128).filter(([id, width]) => validKey(id) && typeof width === 'number' && Number.isFinite(width) && width >= 60 && width <= 1600));
  }
  if (Array.isArray(candidate.hidden)) blank.hidden = [...new Set(candidate.hidden.filter(id => typeof id === 'string' && id !== 'name' && validKey(id)))].slice(0, 128);
  if (Array.isArray(candidate.order)) blank.order = [...new Set(candidate.order.filter(id => typeof id === 'string' && validKey(id)))].slice(0, 128);
  if (Array.isArray(candidate.wrapped)) blank.wrapped = [...new Set(candidate.wrapped.filter(id => typeof id === 'string' && validKey(id)))].slice(0,128);
  return blank;
}
export function orderedColumns(columns: ColumnDefinition[], order: string[] = []) {
  const byId = new Map(columns.map(column => [column.id, column]));
  const result = [...new Set(order)].map(id => byId.get(id)).filter((column): column is ColumnDefinition => !!column);
  return [...result, ...columns.filter(column => !order.includes(column.id))];
}
export function moveColumn(order: string[], source: string, target: string) {
  if (source === target || !order.includes(source) || !order.includes(target)) return order;
  const result = order.filter(id => id !== source); result.splice(order.indexOf(target), 0, source); return result;
}
export function columnWidth(column: ColumnDefinition, preferences: ColumnPreferences) {
  return Math.round(Math.max(column.min, Math.min(column.max, preferences.widths[column.id] ?? column.width)));
}
