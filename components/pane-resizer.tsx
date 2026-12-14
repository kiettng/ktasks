'use client';
import { useEffect, useRef, useState, type PointerEvent, type RefObject } from 'react';
import { Minus, Plus, RotateCcw, X } from 'lucide-react';
import { boundedWidth } from '../lib/pane-layout';

interface Props {
  label: string; value: number; min: number; max: number; defaultValue: number;
  owner: RefObject<HTMLElement | null>; property: string;
  change: (width: number) => void; reverse?: boolean; className?: string;
}
export function PaneResizer({ label, value, min, max, defaultValue, owner, property, change, reverse = false, className = '' }: Props) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const handle = useRef<HTMLButtonElement>(null);
  const moved = useRef(false);
  const drag = useRef<{ x: number; before: number; width: number } | null>(null);
  const clamp = (width: number) => boundedWidth(width, min, max);
  const preview = (width: number) => { owner.current?.style.setProperty(property, `${width}px`); handle.current?.setAttribute('aria-valuenow', String(width)); handle.current?.setAttribute('aria-valuetext',`${width} pixel`); };
  useEffect(() => {
    if (!open) return;
    const outside = (event: globalThis.PointerEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', outside);
    const leave = (event: FocusEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener('focusin', leave);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('focusin', leave); };
  }, [open]);
  useEffect(() => () => { document.documentElement.classList.remove('is-pane-resizing'); }, []);
  function start(event: PointerEvent<HTMLButtonElement>) {
    if (event.button !== 0) return;
    event.preventDefault(); event.currentTarget.focus(); setOpen(false); moved.current = false;
    drag.current = { x: event.clientX, before: value, width: value };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function move(event: PointerEvent<HTMLButtonElement>) {
    const active = drag.current; if (!active) return;
    if (Math.abs(event.clientX - active.x) < 3 && !moved.current) return;
    moved.current = true; document.documentElement.classList.add('is-pane-resizing');
    active.width = clamp(active.before + (event.clientX - active.x) * (reverse ? -1 : 1)); preview(active.width);
  }
  function finish(event: PointerEvent<HTMLButtonElement>, cancel = false) {
    const active = drag.current; if (!active) return;
    drag.current = null; document.documentElement.classList.remove('is-pane-resizing');
    if (cancel) { preview(active.before); moved.current = true; } else if (moved.current) change(active.width);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  }
  function close() { setOpen(false); handle.current?.focus(); }
  function apply(width: number) { change(clamp(width)); }
  return <div ref={root} className={`pane-boundary ${className}`} onKeyDown={event => { if (event.key === 'Escape' && open) { event.preventDefault(); event.stopPropagation(); close(); } }}>
    <button ref={handle} type="button" role="separator" className="pane-resize-handle" aria-label={`Đổi độ rộng ${label}`} aria-orientation="vertical" aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} aria-valuetext={`${value} pixel`} title={`Kéo để co giãn ${label} · Nhấn để nhập kích thước · ← → để chỉnh · Home để mặc định`} onPointerDown={start} onPointerMove={move} onPointerUp={event=>finish(event)} onPointerCancel={event=>finish(event,true)} onLostPointerCapture={event=>{if(drag.current)finish(event,true);}} onClick={()=>{if(moved.current){moved.current=false;return;}setOpen(previous=>!previous);}} onDoubleClick={()=>{apply(defaultValue);setOpen(false);}} onKeyDown={event=>{
      if(['ArrowLeft','ArrowRight','Home'].includes(event.key)) {event.preventDefault();apply(event.key==='Home'?defaultValue:value+(event.key==='ArrowRight'?1:-1)*(reverse?-1:1)*(event.shiftKey?50:10));}
      if(event.key==='Escape'&&drag.current){event.preventDefault();preview(drag.current.before);drag.current=null;document.documentElement.classList.remove('is-pane-resizing');}
    }}><span/></button>
    {open&&<section className="pane-size-popover" aria-label={`Kích thước ${label}`}><header><strong>{label}</strong><button type="button" className="icon-button tiny" aria-label="Đóng chỉnh kích thước" onClick={close}><X size={15}/></button></header><label>Độ rộng (px)<input key={value} type="number" min={min} max={max} defaultValue={value} aria-label={`Độ rộng ${label} (px)`} onBlur={event=>{if(event.target.value)apply(Number(event.target.value));}} onKeyDown={event=>{if(event.key==='Enter'){event.preventDefault();event.currentTarget.blur();}if(event.key==='Escape'){event.currentTarget.value=String(value);}}}/></label><div><button type="button" disabled={value<=min} aria-label={`Thu hẹp ${label}`} onClick={()=>apply(value-20)}><Minus size={15}/>Thu hẹp</button><button type="button" disabled={value>=max} aria-label={`Mở rộng ${label}`} onClick={()=>apply(value+20)}><Plus size={15}/>Mở rộng</button></div><button type="button" className="pane-reset" onClick={()=>apply(defaultValue)}><RotateCcw size={14}/>Mặc định</button><small>Kéo mép hoặc dùng phím ← →. Giữ Shift để chỉnh nhanh.</small></section>}
  </div>;
}
