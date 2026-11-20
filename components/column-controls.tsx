'use client';
import { createPortal } from 'react-dom';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { Columns3, Type, X, RotateCcw, LockKeyhole, MoveHorizontal, ArrowUp, ArrowDown, WrapText, PaintBucket } from 'lucide-react';
import { TaskSelect } from './task-select';
import type { ColumnDefinition, TextScale } from '../lib/column-preferences';

interface Props {
  columns: ColumnDefinition[]; hidden: string[]; widths: Record<string, number>;
  textScale: TextScale; setTextScale: (scale: TextScale) => void;
  toggle: (id: string) => void; width: (id: string, value: number) => void;
  fit: (id: string) => void; reset: () => void; reorder: (source: string, target: string) => void;
  wrapped: string[]; wrap: (id:string)=>void; format?:()=>void;
}
export function ColumnControls(props: Props) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const [portal,setPortal]=useState<Element|null>(null);
  const [position,setPosition]=useState<CSSProperties>({});
  useLayoutEffect(()=>setPortal(trigger.current?.closest('dialog')??trigger.current?.closest('.focus-app')??document.body),[]);
  useLayoutEffect(()=>{
    if(!open||!portal)return;
    const place=()=>{if(!trigger.current||!panel.current)return;const anchor=trigger.current.getBoundingClientRect(),height=panel.current.offsetHeight,width=panel.current.offsetWidth;const below=innerHeight-anchor.bottom-19,above=anchor.top-19;const down=below>=Math.min(height,240)||below>=above;const top=down?anchor.bottom+7:Math.max(12,anchor.top-7-Math.min(height,above));setPosition({position:'fixed',left:Math.max(12,Math.min(innerWidth-width-12,anchor.right-width)),right:'auto',top,maxHeight:Math.max(120,down?innerHeight-top-12:above)});};
    place();window.addEventListener('resize',place);document.addEventListener('scroll',place,true);return()=>{window.removeEventListener('resize',place);document.removeEventListener('scroll',place,true);};
  },[open,portal,props.textScale,props.columns.length]);
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)&&!panel.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);
  return <div className="list-display-tools">
    <div className="column-menu" ref={root} onKeyDown={e => { if (e.key === 'Escape' && open) { e.preventDefault(); e.stopPropagation(); setOpen(false); trigger.current?.focus(); } }}>
      <button ref={trigger} className={`column-menu-trigger ${open ? 'is-active' : ''}`} aria-label="Ẩn hiện và độ rộng cột" aria-expanded={open} onClick={() => setOpen(value => !value)}><Columns3 size={16} aria-hidden="true" />Cột<span>{props.columns.filter(c => !props.hidden.includes(c.id)).length}</span></button>
      {open && portal && createPortal(<section ref={panel} style={position} className="column-menu-panel" aria-label="Thiết lập cột">
        <div className="column-menu-heading"><strong>Hiển thị cột</strong><button className="icon-button tiny" aria-label="Đóng thiết lập cột" onClick={() => { setOpen(false); trigger.current?.focus(); }}><X size={16} /></button></div>
        <p>Kéo tiêu đề để đổi vị trí, hoặc dùng mũi tên bên dưới.</p>
        <div className="column-menu-labels"><span>Tên cột</span><span>Độ rộng (px)</span></div>
        <div className="column-menu-options">{props.columns.map((column,index) => <div className="column-option" key={column.id}>
          <label><input type="checkbox" checked={column.id === 'name' || !props.hidden.includes(column.id)} disabled={column.id === 'name'} onChange={() => props.toggle(column.id)} /><span>{column.label}</span>{column.id === 'name' && <LockKeyhole size={12} aria-hidden="true" />}</label>
          <input key={props.widths[column.id]} className="column-width-input" type="number" aria-label={`Độ rộng: ${column.label}`} min={column.min} max={column.max} defaultValue={props.widths[column.id]} onBlur={e => { const value = Number(e.target.value); if (e.target.value && Number.isFinite(value)) props.width(column.id, value); else e.target.value = String(props.widths[column.id]); }} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur(); } if (e.key === 'Escape') { e.stopPropagation(); e.currentTarget.value = String(props.widths[column.id]); e.currentTarget.blur(); } }} />
          <button className="icon-button tiny" aria-label={`Tự vừa cột ${column.label}`} title="Tự vừa nội dung" onClick={() => props.fit(column.id)}><MoveHorizontal size={15} /></button>
          {column.canWrap&&<button className={`icon-button tiny column-wrap-toggle ${props.wrapped.includes(column.id)?'active':''}`} aria-label={`Xuống dòng: ${column.label}`} aria-pressed={props.wrapped.includes(column.id)} title="Bật/tắt word wrap" onClick={()=>props.wrap(column.id)}><WrapText size={15}/></button>}
          <div className="column-order-buttons"><button className="icon-button tiny" disabled={index===0} aria-label={`Đưa cột ${column.label} lên`} onClick={()=>props.reorder(column.id,props.columns[index-1].id)}><ArrowUp size={12}/></button><button className="icon-button tiny" disabled={index===props.columns.length-1} aria-label={`Đưa cột ${column.label} xuống`} onClick={()=>props.reorder(column.id,props.columns[index+1].id)}><ArrowDown size={12}/></button></div>
        </div>)}</div>
        <button className="column-reset" onClick={props.reset}><RotateCcw size={14} />Khôi phục cột mặc định</button>
        <small>Tự nhớ riêng cho dự án này trên máy.</small>
      </section>,portal)}
    </div>
    {props.format&&<button className="row-format-trigger" aria-label="Định dạng màu hàng" title="Định dạng màu hàng theo điều kiện" onClick={props.format}><PaintBucket size={15}/><span>Màu hàng</span></button>}
    <div className="text-size-control"><Type size={16} aria-hidden="true" /><span>Cỡ chữ</span><TaskSelect label="Cỡ chữ giao diện" value={props.textScale} choices={[{value:'small',label:'Nhỏ · 14px'},{value:'medium',label:'Vừa · 16px'},{value:'large',label:'Lớn · 18px'}]} change={scale=>props.setTextScale(scale as TextScale)} control /></div>
  </div>;
}
