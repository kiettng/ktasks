'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import { createDocExtensions } from '../lib/doc-editor-extensions';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import { Bold, Italic, Underline, Strikethrough, List, ListOrdered, ListChecks, AlignLeft, AlignCenter, AlignRight, IndentIncrease, IndentDecrease, Undo2, Redo2, Link, Unlink, ImagePlus, Table2, Quote, Code, RemoveFormatting, Highlighter, Type, Minus, Trash2, Plus, ChevronDown } from 'lucide-react';
import type { ProjectDoc } from '../lib/model';
import { isRichText, plainToRichText, richTextPlainText, safeDocLink, safeImageSource } from '../lib/rich-text';
import { TaskSelect } from './task-select';
import { Modal } from './workspace-forms';
import { trackDocJob } from '../lib/doc-editor-jobs';

interface Props {
  doc: ProjectDoc;
  change: (patch: Partial<Pick<ProjectDoc, 'content' | 'richText'>>) => void;
  header: ReactNode;
  maxBytes: number;
}
const textColors = ['#172033', '#475569', '#1d4ed8', '#15803d', '#b91c1c', '#7c3aed', '#92400e', '#ffffff'];
const highlights = ['#fef08a', '#bbf7d0', '#bfdbfe', '#fbcfe8', '#ddd6fe', '#fed7aa'];
/** Images are embedded offline, resized before entering either SQLite or a backup. */
async function readDocImage(file: File): Promise<string> {
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 8 * 1024 * 1024) throw new Error('Chọn ảnh PNG, JPG hoặc WebP, tối đa 8 MB.');
  const url = URL.createObjectURL(file);
  try {
    const image = new window.Image();
    image.src = url;
    await image.decode();
    if (image.naturalWidth * image.naturalHeight > 40_000_000) throw new Error('Ảnh quá lớn. Hãy chọn ảnh dưới 40 megapixel.');
    const scale = Math.min(1, 1400 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Không thể đọc ảnh này.');
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const output = canvas.toDataURL('image/webp', .82);
    if (!safeImageSource(output)) throw new Error('Ảnh còn quá lớn sau tối ưu. Hãy dùng ảnh nhỏ hơn.');
    return output;
  } finally { URL.revokeObjectURL(url); }
}

export function DocsEditor({ doc, change, header, maxBytes }: Props) {
  const changeRef = useRef(change);
  const budgetRef = useRef({ doc, maxBytes });
  useEffect(() => { changeRef.current = change; budgetRef.current = { doc, maxBytes }; }, [change, doc, maxBytes]);
  const [error, setError] = useState('');
  const [imageBusy, setImageBusy] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);
  const imageHandler = useRef<(file: File) => void>(() => {});
  const signature = useRef('');
  const initial = doc.richText && richTextPlainText(doc.richText) === doc.content ? doc.richText : plainToRichText(doc.content);
  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: false,
    extensions: createDocExtensions(),
    content: initial,
    editorProps: {
      attributes: { role: 'textbox', 'aria-label': 'Nội dung ghi chú', 'aria-multiline': 'true', spellcheck: 'false' },
      handlePaste(_view, event) {
        const image = [...(event.clipboardData?.files ?? [])].find(file => file.type.startsWith('image/'));
        if (image) { event.preventDefault(); imageHandler.current(image); return true; }
        return false;
      },
      handleDrop(_view, event) {
        const image = [...(event.dataTransfer?.files ?? [])].find(file => file.type.startsWith('image/'));
        if (image) { event.preventDefault(); imageHandler.current(image); return true; }
        return false;
      },
    },
    onUpdate({ editor: current }) {
      const json = current.getJSON();
      if (!isRichText(json)) return;
      signature.current = JSON.stringify(json);
      setError('');
      changeRef.current({ content: richTextPlainText(json), richText: json });
    },
  });
  useEffect(() => {
    if (!editor) return;
    const key = new PluginKey('portableContentGuard');
    editor.registerPlugin(new Plugin({ key, filterTransaction(transaction) {
      if (!transaction.docChanged) return true;
      const json = transaction.doc.toJSON();
      if (isRichText(json) && new TextEncoder().encode(JSON.stringify({ ...budgetRef.current.doc, content: richTextPlainText(json), richText: json })).length <= budgetRef.current.maxBytes) return true;
      queueMicrotask(() => setError('Không thể thêm nội dung này: trang tối đa 100.000 ký tự / 4 MB. Liên kết và ảnh phải đúng định dạng.'));
      return false;
    } }));
    return () => { if (!editor.isDestroyed) editor.unregisterPlugin(key); };
  }, [editor]);
  const state = useEditorState({ editor, selector: ({ editor: current }) => current ? ({
    bold: current.isActive('bold'), italic: current.isActive('italic'), underline: current.isActive('underline'), strike: current.isActive('strike'),
    bullet: current.isActive('bulletList'), ordered: current.isActive('orderedList'), task: current.isActive('taskList'),
    alignment: (current.getAttributes('paragraph').textAlign ?? current.getAttributes('heading').textAlign ?? 'left') as string,
    heading: current.isActive('heading') ? String(current.getAttributes('heading').level) : current.isActive('codeBlock') ? 'code' : current.isActive('blockquote') ? 'quote' : 'normal',
    font: current.getAttributes('textStyle').fontFamily ?? 'Segoe UI', size: current.getAttributes('textStyle').fontSize ?? '16px',
    table: current.isActive('table'), link: current.isActive('link'), undo: current.can().undo(), redo: current.can().redo(),
  }) : null });
  useEffect(() => {
    if (!editor) return;
    const source = doc.richText && richTextPlainText(doc.richText) === doc.content ? doc.richText : plainToRichText(doc.content);
    const next = JSON.stringify(source);
    if (signature.current && signature.current !== next && JSON.stringify(editor.getJSON()) !== next) editor.commands.setContent(source, { emitUpdate: false });
    signature.current = next;
  }, [doc.content, doc.richText, editor]);
  async function insertImage(file: File) {
    if (!editor || imageBusy) return;
    const target = editor;
    const position = editor.state.selection.from;
    setImageBusy(true);
    try {
      const src = await readDocImage(file);
      if (!target.isDestroyed) target.chain().focus().insertContentAt(Math.min(position, target.state.doc.content.size), { type: 'image', attrs: { src, alt: file.name.slice(0, 300), width: 640 } }).run();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Không thể chèn ảnh.'); }
    finally { setImageBusy(false); if (fileInput.current) fileInput.current.value = ''; }
  }
  useEffect(() => { imageHandler.current = file => { void trackDocJob(insertImage(file)); }; });
  function tool(label: string, icon: ReactNode, action: () => void, active = false, disabled = false) {
    return <button type="button" className={`ribbon-button ${active ? 'active' : ''}`} title={label} aria-label={label} aria-pressed={active} disabled={!editor || disabled} onMouseDown={event => event.preventDefault()} onClick={action}>{icon}</button>;
  }
  function indent(direction: number) {
    if (!editor) return;
    if (editor.isActive('listItem')) { editor.chain().focus()[direction > 0 ? 'sinkListItem' : 'liftListItem']('listItem').run(); return; }
    if (editor.isActive('taskItem')) { editor.chain().focus()[direction > 0 ? 'sinkListItem' : 'liftListItem']('taskItem').run(); return; }
    const type = editor.isActive('heading') ? 'heading' : 'paragraph';
    editor.chain().focus().updateAttributes(type, { indent: Math.max(0, Math.min(6, Number(editor.getAttributes(type).indent ?? 0) + direction)) }).run();
  }
  function palette(label: string, icon: ReactNode, colors: string[], apply: (color: string) => void, clear: () => void) {
    return <details className="ribbon-palette"><summary title={label} aria-label={label}>{icon}<ChevronDown size={11}/></summary><div className="ribbon-colors" aria-label={label}>{colors.map(color => <button key={color} type="button" aria-label={`${label} ${color}`} title={color} style={{ background: color }} onMouseDown={event => event.preventDefault()} onClick={event => { apply(color); event.currentTarget.closest('details')?.removeAttribute('open'); }}/>) }<button type="button" className="palette-clear" onClick={event => { clear(); event.currentTarget.closest('details')?.removeAttribute('open'); }}>Mặc định</button></div></details>;
  }
  return <div className="rich-editor-shell">
    <div className="docs-ribbon" role="toolbar" aria-label="Định dạng ghi chú">
      <div className="ribbon-group ribbon-history"><div className="ribbon-tools">{tool('Hoàn tác (Ctrl+Z)', <Undo2 size={18}/>, () => editor?.chain().focus().undo().run(), false, !state?.undo)}{tool('Làm lại (Ctrl+Y)', <Redo2 size={18}/>, () => editor?.chain().focus().redo().run(), false, !state?.redo)}</div><small>Lịch sử</small></div>
      <div className="ribbon-group"><div className="ribbon-tools">
        <TaskSelect control label="Font chữ" value={state?.font ?? 'Segoe UI'} choices={['Segoe UI', 'Arial', 'Georgia', 'Consolas'].map(value => ({ value, label: value }))} change={value => editor?.chain().focus().setFontFamily(value).run()}/>
        <TaskSelect control label="Cỡ chữ" value={state?.size ?? '16px'} choices={[12,14,16,18,20,24,28,32].map(size => ({ value: size + 'px', label: String(size) }))} change={value => editor?.chain().focus().setFontSize(value).run()}/>
      </div><div className="ribbon-tools">
        {tool('Đậm (Ctrl+B)', <Bold size={17}/>, () => editor?.chain().focus().toggleBold().run(), state?.bold)}
        {tool('Nghiêng (Ctrl+I)', <Italic size={17}/>, () => editor?.chain().focus().toggleItalic().run(), state?.italic)}
        {tool('Gạch chân (Ctrl+U)', <Underline size={17}/>, () => editor?.chain().focus().toggleUnderline().run(), state?.underline)}
        {tool('Gạch ngang', <Strikethrough size={17}/>, () => editor?.chain().focus().toggleStrike().run(), state?.strike)}
        {palette('Màu chữ', <Type size={17}/>, textColors, color => editor?.chain().focus().setColor(color).run(), () => editor?.chain().focus().unsetColor().run())}
        {palette('Tô sáng', <Highlighter size={17}/>, highlights, color => editor?.chain().focus().setHighlight({ color }).run(), () => editor?.chain().focus().unsetHighlight().run())}
      </div><small>Phông chữ</small></div>
      <div className="ribbon-group"><div className="ribbon-tools">
        {tool('Danh sách chấm', <List size={18}/>, () => editor?.chain().focus().toggleBulletList().run(), state?.bullet)}
        {tool('Danh sách đánh số', <ListOrdered size={18}/>, () => editor?.chain().focus().toggleOrderedList().run(), state?.ordered)}
        {tool('Checklist', <ListChecks size={18}/>, () => editor?.chain().focus().toggleTaskList().run(), state?.task)}
        {tool('Giảm thụt dòng', <IndentDecrease size={18}/>, () => indent(-1))}
        {tool('Tăng thụt dòng', <IndentIncrease size={18}/>, () => indent(1))}
      </div><div className="ribbon-tools">
        {tool('Căn trái', <AlignLeft size={18}/>, () => editor?.chain().focus().setTextAlign('left').run(), state?.alignment === 'left')}
        {tool('Căn giữa', <AlignCenter size={18}/>, () => editor?.chain().focus().setTextAlign('center').run(), state?.alignment === 'center')}
        {tool('Căn phải', <AlignRight size={18}/>, () => editor?.chain().focus().setTextAlign('right').run(), state?.alignment === 'right')}
        {tool('Trích dẫn', <Quote size={17}/>, () => editor?.chain().focus().toggleBlockquote().run())}
        {tool('Đường phân cách', <Minus size={18}/>, () => editor?.chain().focus().setHorizontalRule().run())}
      </div><small>Đoạn văn</small></div>
      <div className="ribbon-group"><div className="ribbon-tools">
        <TaskSelect control label="Kiểu văn bản" value={state?.heading ?? 'normal'} choices={[{value:'normal',label:'Văn bản thường'},...Array.from({length:6},(_,i)=>({value:String(i+1),label:`Tiêu đề ${i+1}`})),{value:'quote',label:'Trích dẫn'},{value:'code',label:'Mã nguồn'}]} change={value => { if (!editor) return; const chain=editor.chain().focus(); if(value==='normal')chain.clearNodes().setParagraph().run();else if(value==='code')chain.toggleCodeBlock().run();else if(value==='quote')chain.toggleBlockquote().run();else chain.setHeading({level:Number(value) as 1|2|3|4|5|6}).run(); }}/>
      </div><div className="ribbon-tools">{tool('Xóa định dạng', <RemoveFormatting size={18}/>, () => editor?.chain().focus().unsetAllMarks().clearNodes().run())}{tool('Mã nguồn', <Code size={18}/>, () => editor?.chain().focus().toggleCodeBlock().run())}</div><small>Kiểu</small></div>
      <div className="ribbon-group"><div className="ribbon-tools">
        <button type="button" className="ribbon-insert" disabled={!editor} onMouseDown={e=>e.preventDefault()} onClick={()=>{setLinkUrl(editor?.getAttributes('link').href??'');setLinkOpen(true);}}><Link size={18}/>Liên kết</button>
        <button type="button" className="ribbon-insert" disabled={!editor || imageBusy} onMouseDown={e=>e.preventDefault()} onClick={()=>fileInput.current?.click()}><ImagePlus size={18}/>{imageBusy?'Đang đọc…':'Ảnh'}</button>
      </div><div className="ribbon-tools">
        <button type="button" className="ribbon-insert" disabled={!editor} onMouseDown={e=>e.preventDefault()} onClick={()=>editor?.chain().focus().insertTable({rows:3,cols:3,withHeaderRow:true}).run()}><Table2 size={18}/>Bảng 3 × 3</button>
        {state?.link && tool('Bỏ liên kết', <Unlink size={17}/>, ()=>editor?.chain().focus().unsetLink().run())}
      </div><small>Chèn</small></div>
    </div>
    {state?.table && <div className="table-actions" role="toolbar" aria-label="Chỉnh sửa bảng">
      <button type="button" onMouseDown={e=>e.preventDefault()} onClick={()=>editor?.chain().focus().addRowAfter().run()}><Plus size={14}/>Thêm hàng</button>
      <button type="button" onMouseDown={e=>e.preventDefault()} onClick={()=>editor?.chain().focus().addColumnAfter().run()}><Plus size={14}/>Thêm cột</button>
      <button type="button" onMouseDown={e=>e.preventDefault()} onClick={()=>editor?.chain().focus().deleteRow().run()}>Xóa hàng</button>
      <button type="button" onMouseDown={e=>e.preventDefault()} onClick={()=>editor?.chain().focus().deleteColumn().run()}>Xóa cột</button>
      <button type="button" onMouseDown={e=>e.preventDefault()} onClick={()=>editor?.chain().focus().deleteTable().run()}><Trash2 size={14}/>Xóa bảng</button>
    </div>}
    {error && <div role="alert" className="doc-editor-error">{error}<button type="button" onClick={()=>setError('')}>Đóng</button></div>}
    {header}
    <EditorContent editor={editor} className="doc-rich-content"/>
    <input ref={fileInput} type="file" accept="image/png,image/jpeg,image/webp" aria-label="Chọn ảnh ghi chú" hidden onChange={event=>{const file=event.target.files?.[0];if(file)void trackDocJob(insertImage(file));}}/>
    {linkOpen && <Modal title="Liên kết" close={()=>setLinkOpen(false)}><form onSubmit={event=>{event.preventDefault();const href=linkUrl.trim();if(!safeDocLink(href)){setError('Liên kết cần bắt đầu bằng https://, http:// hoặc mailto:.');return;}if(editor){const chain=editor.chain().focus();if(editor.state.selection.empty&&!editor.isActive('link'))chain.insertContent({type:'text',text:href,marks:[{type:'link',attrs:{href}}]}).run();else chain.extendMarkRange('link').setLink({href}).run();}setLinkOpen(false);}}><div className="form-body"><label className="field"><span>Địa chỉ liên kết</span><input autoFocus required type="text" maxLength={2000} value={linkUrl} placeholder="https://…" onChange={event=>setLinkUrl(event.target.value)}/></label></div><footer className="form-footer"><button type="button" className="button secondary" onClick={()=>setLinkOpen(false)}>Hủy</button><button className="button primary" type="submit">Áp dụng</button></footer></form></Modal>}
  </div>;
}
