/** Portable, allowlisted editor data. Never store or render arbitrary HTML. */
export interface RichTextNode {
  type: string;
  text?: string;
  attrs?: Record<string, unknown>;
  marks?: { type: string; attrs?: Record<string, unknown> }[];
  content?: RichTextNode[];
}
export type RichTextDocument = RichTextNode & { type: 'doc' };
export const MAX_RICH_BYTES = 4 * 1024 * 1024;
export const MAX_IMAGE_SOURCE = 1_200_000;
export const MAX_WORKSPACE_BYTES = 15 * 1024 * 1024;
const blockTypes = new Set(['paragraph', 'heading', 'bulletList', 'orderedList', 'taskList', 'blockquote', 'codeBlock', 'horizontalRule', 'image', 'table']);
const nodeTypes = new Set(['doc', 'text', 'hardBreak', 'listItem', 'taskItem', 'tableRow', 'tableCell', 'tableHeader', ...blockTypes]);
const record = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value);
const short = (value: unknown, max: number) => typeof value === 'string' && value.length <= max;
const optional = (value: unknown) => value === null || value === undefined;
export function safeDocLink(value: string) {
  if (value.length > 2000 || /[\u0000-\u0020<>]/.test(value)) return false;
  try { return ['https:', 'http:', 'mailto:'].includes(new URL(value).protocol); } catch { return false; }
}
export function safeImageSource(value: unknown): value is string {
  return typeof value === 'string' && value.length <= MAX_IMAGE_SOURCE && /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(value);
}
function safeColor(value: unknown) {
  return optional(value) || (short(value, 60) && (/^#[\da-f]{3,8}$/i.test(String(value)) || /^(?:rgba?|hsla?)\([\d\s.,%/+-]+\)$/i.test(String(value)) || /^(?:black|white|red|blue|green|yellow|gray|grey|orange|purple|pink|teal|navy|transparent)$/i.test(String(value))));
}
function attrsValid(type: string, attrs: Record<string, unknown>) {
  const keys: Record<string, string[]> = {
    paragraph: ['textAlign', 'indent'], heading: ['level', 'textAlign', 'indent'], orderedList: ['start', 'type'],
    taskItem: ['checked'], codeBlock: ['language'], image: ['src', 'alt', 'title', 'width', 'height'],
    table: [], tableRow: ['rowHeight'], tableCell: ['colspan', 'rowspan', 'colwidth', 'align', 'backgroundColor', 'verticalAlign', 'borderColor', 'borderWidth', 'borderStyle', 'cellPadding'], tableHeader: ['colspan', 'rowspan', 'colwidth', 'align', 'backgroundColor', 'verticalAlign', 'borderColor', 'borderWidth', 'borderStyle', 'cellPadding'],
    link: ['href', 'target', 'rel', 'class', 'title'], highlight: ['color'],
    textStyle: ['color', 'backgroundColor', 'fontFamily', 'fontSize', 'lineHeight'],
  };
  if (Object.keys(attrs).some(key => !(keys[type] ?? []).includes(key))) return false;
  for (const [key, value] of Object.entries(attrs)) {
    if (optional(value)) continue;
    if (['textAlign', 'align'].includes(key) && !['left', 'center', 'right', 'justify'].includes(String(value))) return false;
    if (key === 'indent' && (!Number.isInteger(value) || Number(value) < 0 || Number(value) > 6)) return false;
    if (key === 'level' && (!Number.isInteger(value) || Number(value) < 1 || Number(value) > 6)) return false;
    if (key === 'start' && (!Number.isInteger(value) || Number(value) < 1 || Number(value) > 100000)) return false;
    if (key === 'type' && !['1', 'a', 'A', 'i', 'I'].includes(String(value))) return false;
    if (key === 'checked' && typeof value !== 'boolean') return false;
    if (key === 'language' && !short(value, 60)) return false;
    if (key === 'src' && !safeImageSource(value)) return false;
    if (['alt', 'title'].includes(key) && !short(value, 300)) return false;
    if (['width', 'height'].includes(key) && (!Number.isInteger(Number(value)) || Number(value) < 32 || Number(value) > 3000)) return false;
    if (['colspan', 'rowspan'].includes(key) && (!Number.isInteger(value) || Number(value) < 1 || Number(value) > 30)) return false;
    if (key === 'colwidth' && (!Array.isArray(value) || value.length > 30 || value.some(n => !Number.isInteger(n) || (n !== 0 && (n < 25 || n > 3000))))) return false;
    if (key === 'rowHeight' && (!Number.isInteger(value) || Number(value)<24 || Number(value)>600)) return false;
    if (key === 'verticalAlign' && !['top','middle','bottom'].includes(String(value))) return false;
    if (key === 'borderStyle' && !['solid','dashed','dotted'].includes(String(value))) return false;
    if (key === 'borderWidth' && (!Number.isInteger(value) || Number(value)<0 || Number(value)>6)) return false;
    if (key === 'cellPadding' && (!Number.isInteger(value) || Number(value)<0 || Number(value)>24)) return false;
    if (key === 'href' && (typeof value !== 'string' || !safeDocLink(value))) return false;
    if (key === 'target' && !['_blank', '_self'].includes(String(value))) return false;
    if (['class', 'rel'].includes(key) && (!short(value, 120) || !/^[\w\s-]*$/.test(String(value)))) return false;
    if (['color', 'backgroundColor', 'borderColor'].includes(key) && !safeColor(value)) return false;
    if (key === 'fontFamily' && (!short(value, 120) || !/^[\p{L}\d\s,'"-]+$/u.test(String(value)))) return false;
    if (key === 'fontSize' && (typeof value !== 'string' || !/^(?:[8-9]|[1-6]\d|7[0-2])(?:px|pt)$/.test(value))) return false;
    if (key === 'lineHeight' && !/^(?:normal|[1-3](?:\.\d{1,2})?)$/.test(String(value))) return false;
  }
  return true;
}
export function isRichText(value: unknown): value is RichTextDocument {
  let nodes = 0;
  let characters = 0;
  function visit(node: unknown, depth: number): boolean {
    if (!record(node) || !nodeTypes.has(String(node.type)) || depth > 24 || ++nodes > 20000) return false;
    if (Object.keys(node).some(key => !['type', 'text', 'attrs', 'marks', 'content'].includes(key))) return false;
    if (node.type === 'doc' && depth !== 0) return false;
    if (node.type === 'text') {
      if (typeof node.text !== 'string' || !node.text.length || (characters += node.text.length) > 100000 || node.content !== undefined) return false;
    } else if (node.text !== undefined) return false;
    if (node.attrs !== undefined && (!record(node.attrs) || !attrsValid(String(node.type), node.attrs))) return false;
    if (node.type === 'image' && (!record(node.attrs) || !safeImageSource(node.attrs.src))) return false;
    if (node.type === 'heading' && (!record(node.attrs) || !Number.isInteger(node.attrs.level))) return false;
    if (node.marks !== undefined && (!Array.isArray(node.marks) || node.marks.length > 12 || node.marks.some(mark => !record(mark) || !['bold', 'italic', 'strike', 'underline', 'code', 'link', 'highlight', 'textStyle'].includes(String(mark.type)) || (mark.attrs !== undefined && (!record(mark.attrs) || !attrsValid(String(mark.type), mark.attrs))) || (mark.type === 'link' && (!record(mark.attrs) || typeof mark.attrs.href !== 'string' || !safeDocLink(mark.attrs.href)))))) return false;
    if (node.content !== undefined) {
      if (!Array.isArray(node.content) || ['text', 'hardBreak', 'horizontalRule', 'image'].includes(String(node.type))) return false;
      const allowed = node.type === 'doc' || ['blockquote', 'listItem', 'taskItem', 'tableCell', 'tableHeader'].includes(String(node.type)) ? blockTypes
        : ['paragraph', 'heading'].includes(String(node.type)) ? new Set(['text', 'hardBreak'])
        : node.type === 'codeBlock' ? new Set(['text'])
        : node.type === 'table' ? new Set(['tableRow']) : node.type === 'tableRow' ? new Set(['tableCell', 'tableHeader'])
        : new Set([node.type === 'taskList' ? 'taskItem' : 'listItem']);
      if (node.content.some(child => !record(child) || !allowed.has(String(child.type)) || !visit(child, depth + 1))) return false;
    }
    if (['doc', 'bulletList', 'orderedList', 'taskList', 'listItem', 'taskItem', 'blockquote', 'table', 'tableRow', 'tableCell', 'tableHeader'].includes(String(node.type)) && (!Array.isArray(node.content) || !node.content.length)) return false;
    return true;
  }
  try { return record(value) && value.type === 'doc' && JSON.stringify(value).length <= MAX_RICH_BYTES && visit(value, 0) && richTextPlainText(value as unknown as RichTextDocument).length <= 100000; } catch { return false; }
}
export function plainToRichText(text: string): RichTextDocument {
  return { type: 'doc', content: text.split('\n').map(line => ({ type: 'paragraph', ...(line ? { content: [{ type: 'text', text: line }] } : {}) })) };
}
export function richTextPlainText(node: RichTextNode): string {
  if (node.type === 'text') return node.text ?? '';
  if (node.type === 'hardBreak') return '\n';
  const inline = ['paragraph', 'heading', 'codeBlock'].includes(node.type);
  return (node.content ?? []).map(richTextPlainText).join(inline ? '' : '\n');
}
