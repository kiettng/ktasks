'use client';
import { useState } from 'react';
import { useEditorState, type Editor } from '@tiptap/react';
import type { Transaction } from '@tiptap/pm/state';
import { Table2, SlidersHorizontal, RotateCcw } from 'lucide-react';
import { tableContext, selectTableRectangle, formatSelectedCells, setSelectedColumnWidth, setSelectedRowHeight } from '../lib/table-formatting';
import { TaskSelect } from './task-select';
import { ColorPicker } from './color-picker';
import { Modal } from './workspace-forms';

const common = <T,>(values: T[]) => values.length && values.every(value=>Object.is(value,values[0])) ? values[0] : undefined;
function NumericValue({ label, value, min, max, auto = false, change }: {label:string;value:number|undefined;min:number;max:number;auto?:boolean;change:(value:number|null)=>void}) {
  return <label className="table-number-field"><span>{label}</span><input type="number" aria-label={label} title={auto?'0 = tự động':`${min}–${max}`} min={auto?0:min} max={max} defaultValue={value??''} placeholder="Hỗn hợp" onBlur={event=>{
    if(!event.target.value)return;const parsed=Number(event.target.value);if(!Number.isFinite(parsed))return;
    const next=auto&&parsed===0?0:Math.max(min,Math.min(max,Math.round(parsed)));event.target.value=String(next);change(auto&&next===0?null:next);
  }} onKeyDown={event=>{if(event.key==='Enter'){event.preventDefault();event.currentTarget.blur();}if(event.key==='Escape'){event.currentTarget.value=value===undefined?'':String(value);event.currentTarget.blur();}}}/></label>;
}
export function InsertTableDialog({ editor, close }: {editor:Editor;close:()=>void}) {
  const [rows,setRows]=useState(3),[columns,setColumns]=useState(3),[header,setHeader]=useState(true);
  return <Modal title="Chèn bảng" close={close}><form onSubmit={event=>{event.preventDefault();if(!Number.isInteger(rows)||!Number.isInteger(columns)||rows<1||columns<1||rows>30||columns>30)return;editor.chain().focus().insertTable({rows,cols:columns,withHeaderRow:header}).run();close();}}><div className="form-body table-dialog-fields"><label className="field"><span>Số hàng</span><input autoFocus type="number" required min={1} max={30} value={rows} onChange={event=>setRows(Number(event.target.value))}/></label><label className="field"><span>Số cột</span><input type="number" required min={1} max={30} value={columns} onChange={event=>setColumns(Number(event.target.value))}/></label><label className="table-header-choice"><input type="checkbox" checked={header} onChange={event=>setHeader(event.target.checked)}/>Hàng đầu là tiêu đề</label></div><footer className="form-footer"><button className="button secondary" type="button" onClick={close}>Hủy</button><button className="button primary" type="submit"><Table2 size={16}/>Chèn bảng</button></footer></form></Modal>;
}
export function DocTableTools({ editor }: {editor:Editor}) {
  const [formatOpen,setFormatOpen]=useState(false);
  const [range,setRange]=useState<{r1:number;c1:number;r2:number;c2:number}|null>(null);
  const state=useEditorState({editor,selector:({editor:current})=>{
    const context=tableContext(current.state);if(!context)return null;
    const attrs=context.cells.map(cell=>cell.node.attrs);
    const heights:number[]=[];context.table.forEach((row,_offset,index)=>{if(index>=context.rect.top&&index<context.rect.bottom)heights.push(row.attrs.rowHeight??0);});
    return {from:current.state.selection.from,to:current.state.selection.to,rows:context.rows,columns:context.columns,rect:context.rect,count:context.cells.length,
      merge:current.can().mergeCells()&&context.rect.right-context.rect.left<=30&&context.rect.bottom-context.rect.top<=30,split:current.can().splitCell(),
      background:common(attrs.map(a=>a.backgroundColor??'')),borderColor:common(attrs.map(a=>a.borderColor??'')),borderWidth:common(attrs.map(a=>Number(a.borderWidth??1))),borderStyle:common(attrs.map(a=>String(a.borderStyle??'solid'))),
      padding:common(attrs.map(a=>Number(a.cellPadding??8))),vertical:common(attrs.map(a=>String(a.verticalAlign??'top'))),align:common(context.cells.map(c=>String(c.node.attrs.align??c.node.firstChild?.attrs.textAlign??(c.node.type.spec.tableRole==='header_cell'?'center':'left')))),sample:context.cells[0].node.textContent.slice(0,90),
      width:common(attrs.flatMap(a=>a.colwidth??[0])) as number|undefined,height:common(heights),
    };
  }});
  if(!state)return null;
  const key=`${state.from}:${state.to}`;
  function dispatch(transaction:Transaction|null){if(transaction)editor.view.dispatch(transaction);}
  function select(kind:'all'|'row'|'column'){
    const context=tableContext(editor.state);if(!context)return;
    const {rect,rows,columns}=context;
    dispatch(selectTableRectangle(editor.state,kind==='row'?rect.top:0,kind==='column'?rect.left:0,kind==='row'?rect.bottom-1:rows-1,kind==='column'?rect.right-1:columns-1));editor.commands.focus();
  }
  function operation(value:string){
    if(value==='menu')return;
    const chain=editor.chain().focus();
    if(value==='rowBefore')chain.addRowBefore().run();else if(value==='rowAfter')chain.addRowAfter().run();
    else if(value==='columnBefore')chain.addColumnBefore().run();else if(value==='columnAfter')chain.addColumnAfter().run();
    else if(value==='deleteRow')chain.deleteRow().run();else if(value==='deleteColumn')chain.deleteColumn().run();
    else if(value==='headerRow')chain.toggleHeaderRow().run();else if(value==='headerColumn')chain.toggleHeaderColumn().run();else if(value==='headerCell')chain.toggleHeaderCell().run();else if(value==='deleteTable')chain.deleteTable().run();
  }
  const apply=(patch:Parameters<typeof formatSelectedCells>[1])=>dispatch(formatSelectedCells(editor.state,patch));
  const color=(value:string|undefined,fallback:string)=>value&&/^#[\da-f]{6}$/i.test(value)?value:fallback;
  return <section className="doc-table-tools" aria-label="Công cụ bảng"><div className="table-tools-main" role="toolbar" aria-label="Chỉnh sửa bảng">
    <span className="table-selection-summary"><Table2 size={16}/>{state.rows} × {state.columns}<small>{state.count} ô được chọn</small></span>
    <TaskSelect control label="Chọn ô trong bảng" value="menu" choices={[{value:'menu',label:'Chọn ô'},{value:'range',label:'Chọn vùng ô…'},{value:'row',label:'Chọn hàng'},{value:'column',label:'Chọn cột'},{value:'all',label:'Chọn toàn bảng'}]} change={value=>{if(value==='range')setRange({r1:state.rect.top+1,c1:state.rect.left+1,r2:state.rect.bottom,c2:state.rect.right});else if(value!=='menu')select(value as 'all'|'row'|'column');}}/>
    <button type="button" disabled={!state.merge} title="Chọn ít nhất hai ô liền nhau để gộp. Dùng Chọn ô → Chọn vùng ô, hoặc kéo chuột qua các ô." onMouseDown={event=>event.preventDefault()} onClick={()=>editor.chain().focus().mergeCells().run()}>Gộp ô</button>
    <button type="button" disabled={!state.split} title="Đặt con trỏ trong ô đã gộp để tách." onMouseDown={event=>event.preventDefault()} onClick={()=>editor.chain().focus().splitCell().run()}>Tách ô</button>
    <TaskSelect control label="Thao tác hàng và cột" value="menu" choices={[{value:'menu',label:'Hàng & cột'},...(state.rows<30?[{value:'rowBefore',label:'Thêm hàng phía trên'},{value:'rowAfter',label:'Thêm hàng phía dưới'}]:[]),...(state.columns<30?[{value:'columnBefore',label:'Thêm cột bên trái'},{value:'columnAfter',label:'Thêm cột bên phải'}]:[]),{value:'deleteRow',label:'Xóa hàng đã chọn'},{value:'deleteColumn',label:'Xóa cột đã chọn'},{value:'headerRow',label:'Bật/tắt hàng đầu là tiêu đề'},{value:'headerColumn',label:'Bật/tắt cột đầu là tiêu đề'},{value:'headerCell',label:'Bật/tắt ô tiêu đề'},{value:'deleteTable',label:'Xóa bảng'}]} change={operation}/>
    <button type="button" aria-expanded={formatOpen} className={formatOpen?'active':''} onMouseDown={event=>event.preventDefault()} onClick={()=>setFormatOpen(value=>!value)}><SlidersHorizontal size={15}/>Định dạng</button>
  </div>
  {formatOpen&&<Modal title="Định dạng ô và bảng" close={()=>setFormatOpen(false)}><div className="form-body table-properties-body"><p className="table-properties-caption">Áp dụng cho {state.count} ô đang chọn. Các thay đổi được tự động lưu.</p><div className="table-format-preview" aria-label="Xem trước định dạng ô" style={{backgroundColor:state.background||'#fff',borderColor:state.borderColor||'#bac8df',borderWidth:state.borderWidth??1,borderStyle:(state.borderStyle??'solid') as 'solid'|'dotted'|'dashed',textAlign:(state.align??'left') as 'left'|'right'|'center'|'justify',justifyContent:state.vertical==='bottom'?'flex-end':state.vertical==='middle'?'center':'flex-start'}}><span>{state.sample||'Nội dung minh họa'}</span></div><div className="table-format-grid" role="group" aria-label="Định dạng ô và kích thước bảng">
    <div className="table-color-field"><span>Nền ô</span><ColorPicker label="Nền ô bảng" value={color(state.background,'#ffffff')} change={value=>apply({backgroundColor:value})}/><button type="button" onMouseDown={event=>event.preventDefault()} onClick={()=>apply({backgroundColor:null})}>Bỏ màu</button></div>
    <div className="table-color-field"><span>Màu viền</span><ColorPicker label="Viền ô bảng" value={color(state.borderColor,'#bac8df')} change={value=>apply({borderColor:value})}/></div>
    <div className="table-select-field"><span>Căn ngang</span><TaskSelect control label="Căn ngang ô bảng" value={state.align??'mixed'} choices={[...(state.align===undefined?[{value:'mixed',label:'Hỗn hợp'}]:[]),{value:'left',label:'Trái'},{value:'center',label:'Giữa'},{value:'right',label:'Phải'},{value:'justify',label:'Đều'}]} change={value=>{if(value!=='mixed')apply({align:value as 'left'|'center'|'right'|'justify'});}}/></div>
    <div className="table-select-field"><span>Căn dọc</span><TaskSelect control label="Căn dọc ô bảng" value={state.vertical??'mixed'} choices={[...(state.vertical===undefined?[{value:'mixed',label:'Hỗn hợp'}]:[]),{value:'top',label:'Trên'},{value:'middle',label:'Giữa'},{value:'bottom',label:'Dưới'}]} change={value=>{if(value!=='mixed')apply({verticalAlign:value as 'top'|'middle'|'bottom'});}}/></div>
    <div className="table-select-field"><span>Kiểu viền</span><TaskSelect control label="Kiểu viền ô bảng" value={state.borderStyle??'mixed'} choices={[...(state.borderStyle===undefined?[{value:'mixed',label:'Hỗn hợp'}]:[]),{value:'solid',label:'Liền'},{value:'dashed',label:'Nét đứt'},{value:'dotted',label:'Chấm'}]} change={value=>{if(value!=='mixed')apply({borderStyle:value as 'solid'|'dashed'|'dotted'});}}/></div>
    <NumericValue key={key+':border:'+state.borderWidth} label="Dày viền (px)" value={state.borderWidth} min={0} max={6} change={value=>apply({borderWidth:value})}/>
    <NumericValue key={key+':padding:'+state.padding} label="Đệm ô (px)" value={state.padding} min={0} max={24} change={value=>apply({cellPadding:value})}/>
    <NumericValue key={key+':width:'+state.width} label="Rộng cột (px)" value={state.width} min={25} max={3000} auto change={value=>dispatch(setSelectedColumnWidth(editor.state,value))}/>
    <NumericValue key={key+':height:'+state.height} label="Cao hàng (px)" value={state.height} min={24} max={600} auto change={value=>dispatch(setSelectedRowHeight(editor.state,value))}/>
    <button type="button" className="table-clear-format" onMouseDown={event=>event.preventDefault()} onClick={()=>apply({align:null,verticalAlign:null,backgroundColor:null,borderColor:null,borderWidth:null,borderStyle:null,cellPadding:null})}><RotateCcw size={14}/>Xóa định dạng ô</button><small className="table-size-help">Rộng/cao: 0 = tự động. Hàng tự tăng chiều cao để giữ đủ nội dung.</small>
  </div></div><footer className="form-footer"><button type="button" className="button primary" onClick={()=>setFormatOpen(false)}>Xong</button></footer></Modal>}
  {range&&<Modal title="Chọn vùng ô" close={()=>setRange(null)}><form onSubmit={event=>{event.preventDefault();dispatch(selectTableRectangle(editor.state,range.r1-1,range.c1-1,range.r2-1,range.c2-1));setRange(null);editor.commands.focus();}}><div className="form-body table-range-fields"><p>Chọn hình chữ nhật từ ô đầu đến ô cuối, sau đó dùng Gộp ô hoặc định dạng.</p>{([{key:'r1',label:'Từ hàng',max:state.rows},{key:'c1',label:'Từ cột',max:state.columns},{key:'r2',label:'Đến hàng',max:state.rows},{key:'c2',label:'Đến cột',max:state.columns}] as const).map(field=><label key={field.key} className="field"><span>{field.label}</span><input type="number" required min={1} max={field.max} value={range[field.key]} onChange={event=>setRange({...range,[field.key]:Number(event.target.value)})}/></label>)}</div><footer className="form-footer"><button className="button secondary" type="button" onClick={()=>setRange(null)}>Hủy</button><button className="button primary" type="submit">Chọn vùng</button></footer></form></Modal>}
  </section>;
}
