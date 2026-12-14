import type { Node as ProseMirrorNode } from '@tiptap/pm/model';
import { NodeSelection, type EditorState, type Transaction } from '@tiptap/pm/state';
import { CellSelection, TableMap } from '@tiptap/pm/tables';

export interface CellFormat {
  align: 'left' | 'center' | 'right' | 'justify' | null;
  backgroundColor: string | null; verticalAlign: 'top' | 'middle' | 'bottom' | null;
  borderColor: string | null; borderWidth: number | null; borderStyle: 'solid' | 'dashed' | 'dotted' | null;
  cellPadding: number | null;
}
export function tableContext(state: EditorState) {
  try {
    const selection = state.selection;
    let table: ProseMirrorNode | undefined, position = -1;
    if (selection instanceof NodeSelection && selection.node.type.spec.tableRole === 'table') { table = selection.node; position = selection.from; }
    else {
      const anchor = selection instanceof CellSelection ? selection.$anchorCell : selection.$from;
      for (let depth = anchor.depth; depth > 0; depth--) if (anchor.node(depth).type.spec.tableRole === 'table') { table = anchor.node(depth); position = anchor.before(depth); break; }
    }
    if (!table || position < 0) return null;
    const start = position + 1, map = TableMap.get(table);
    const cells: { node: ProseMirrorNode; pos: number }[] = [];
    if (selection instanceof CellSelection) selection.forEachCell((node, pos) => cells.push({ node, pos }));
    else if (selection instanceof NodeSelection && selection.node === table) for (const relative of new Set(map.map)) { const node = table.nodeAt(relative); if (node) cells.push({ node, pos: start + relative }); }
    else for (let depth = selection.$from.depth; depth > 0; depth--) {
      if (['cell', 'header_cell'].includes(selection.$from.node(depth).type.spec.tableRole ?? '')) { cells.push({ node: selection.$from.node(depth), pos: selection.$from.before(depth) }); break; }
    }
    if (!cells.length) return null;
    const rectangles = cells.map(cell => map.findCell(cell.pos - start));
    const rect = { left: Math.min(...rectangles.map(r => r.left)), right: Math.max(...rectangles.map(r => r.right)), top: Math.min(...rectangles.map(r => r.top)), bottom: Math.max(...rectangles.map(r => r.bottom)) };
    return { table, position, start, map, cells, rect, rows: map.height, columns: map.width };
  } catch { return null; }
}
export function selectTableRectangle(state: EditorState, fromRow: number, fromColumn: number, toRow: number, toColumn: number): Transaction | null {
  const context = tableContext(state); if (!context) return null;
  if (![fromRow, fromColumn, toRow, toColumn].every(Number.isInteger) || Math.min(fromRow,toRow,fromColumn,toColumn)<0 || Math.max(fromRow,toRow)>=context.rows || Math.max(fromColumn,toColumn)>=context.columns) return null;
  const anchor = context.start + context.map.map[fromRow * context.columns + fromColumn];
  const head = context.start + context.map.map[toRow * context.columns + toColumn];
  return state.tr.setSelection(CellSelection.create(state.doc, anchor, head));
}
export function formatSelectedCells(state: EditorState, patch: Partial<CellFormat>): Transaction | null {
  const context = tableContext(state); if (!context) return null;
  const transaction = state.tr;
  for (const {node, pos} of context.cells) {
    transaction.setNodeMarkup(pos, undefined, { ...node.attrs, ...patch });
    if (Object.hasOwn(patch, 'align')) node.descendants((child, offset) => {
      if (['paragraph','heading'].includes(child.type.name)) transaction.setNodeMarkup(pos + 1 + offset, undefined, { ...child.attrs, textAlign: patch.align });
    });
  }
  return transaction;
}
/** A column width is applied consistently to every row, including the part of a merged cell. */
export function setSelectedColumnWidth(state: EditorState, width: number | null): Transaction | null {
  const context = tableContext(state); if (!context || (width !== null && (!Number.isInteger(width) || width < 25 || width > 3000))) return null;
  const transaction = state.tr;
  context.table.forEach((row, rowOffset) => row.forEach((cell, cellOffset) => {
    const pos = context.start + rowOffset + 1 + cellOffset, rect = context.map.findCell(pos - context.start);
    const widths = Array.from({length:cell.attrs.colspan as number}, (_, index) => Number(cell.attrs.colwidth?.[index] ?? 0));
    let changed = false;
    for (let index=0;index<widths.length;index++) if (rect.left+index>=context.rect.left && rect.left+index<context.rect.right) { widths[index]=width??0; changed=true; }
    if (changed) transaction.setNodeMarkup(pos, undefined, { ...cell.attrs, colwidth: widths.some(Boolean) ? widths : null });
  }));
  return transaction;
}
export function setSelectedRowHeight(state: EditorState, height: number | null): Transaction | null {
  const context = tableContext(state); if (!context || (height !== null && (!Number.isInteger(height) || height < 24 || height > 600))) return null;
  const transaction = state.tr;
  context.table.forEach((row, offset, index) => { if (index>=context.rect.top && index<context.rect.bottom) transaction.setNodeMarkup(context.start+offset, undefined, {...row.attrs,rowHeight:height}); });
  return transaction;
}
