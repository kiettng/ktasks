'use client';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Check, X } from 'lucide-react';
import { solidColor } from '../lib/color-style';

export const DROPDOWN_COLORS = [
  { name: 'Tím', value: '#7c3aed' }, { name: 'Xanh dương', value: '#2563eb' },
  { name: 'Xanh da trời', value: '#0284c7' }, { name: 'Xanh ngọc', value: '#0d9488' },
  { name: 'Xanh lá', value: '#16a34a' }, { name: 'Vàng', value: '#facc15' },
  { name: 'Cam', value: '#f97316' }, { name: 'Đỏ', value: '#dc2626' },
  { name: 'Hồng', value: '#db2777' }, { name: 'Tím nhạt', value: '#a78bfa' },
  { name: 'Bạc hà', value: '#6ee7b7' }, { name: 'Xám', value: '#64748b' },
];
export function ColorPicker({ label, value, change }: { label: string; value: string; change: (color: string) => void }) {
  const [open, setOpen] = useState(false);
  const [hex, setHex] = useState(value);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const [position, setPosition] = useState({ above: false, left: 0 });
  const id = useId();
  useEffect(() => setHex(value), [value]);
  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      if (!root.current || !panel.current) return;
      const anchor = root.current.getBoundingClientRect();
      const bounds = root.current.closest('dialog')?.getBoundingClientRect();
      const bottom = Math.min(innerHeight, bounds?.bottom ?? innerHeight) - 12;
      const right = Math.min(innerWidth, bounds?.right ?? innerWidth) - 12;
      const above = bottom - anchor.bottom < panel.current.offsetHeight + 7 && anchor.top > panel.current.offsetHeight + 20;
      const left = Math.min(0, right - anchor.left - panel.current.offsetWidth);
      setPosition(previous => previous.above === above && previous.left === left ? previous : { above, left });
    };
    place(); window.addEventListener('resize', place); document.addEventListener('scroll', place, true);
    return () => { window.removeEventListener('resize', place); document.removeEventListener('scroll', place, true); };
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);
  function close() { setOpen(false); trigger.current?.focus(); }
  function choose(color: string) { change(color); close(); }
  return <div className="preset-color-picker" ref={root} onKeyDown={e => { if (e.key === 'Escape' && open) { e.preventDefault(); e.stopPropagation(); close(); } }}>
    <button type="button" ref={trigger} className="preset-color-trigger" aria-label={`Mở bảng màu: ${label}`} aria-expanded={open} aria-controls={id} title={`${label}: ${value}`} onClick={() => setOpen(v => !v)}><span style={{ background: value }} /></button>
    {open && <section ref={panel} id={id} className={`preset-color-panel ${position.above ? 'is-above' : ''}`} style={{ left: position.left }} aria-label={`Bảng màu ${label}`}>
      <div className="preset-color-heading"><strong>Màu gợi ý</strong><button type="button" className="icon-button tiny" aria-label="Đóng bảng màu" onClick={close}><X size={15} /></button></div>
      <div className="preset-color-grid" onKeyDown={e => {
        const keys = ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End'];
        if (!keys.includes(e.key)) return;
        const buttons = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('button'));
        const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
        const next = e.key === 'Home' ? 0 : e.key === 'End' ? 11 : (index + ({ ArrowRight: 1, ArrowLeft: -1, ArrowDown: 4, ArrowUp: -4 }[e.key] ?? 0) + 12) % 12;
        e.preventDefault(); buttons[next]?.focus();
      }}>{DROPDOWN_COLORS.map(color => <button type="button" key={color.value} aria-label={`Chọn màu ${color.name}`} aria-pressed={value.toLowerCase() === color.value} title={`${color.name} · ${color.value}`} style={solidColor(color.value)} onClick={() => choose(color.value)}>{value.toLowerCase() === color.value && <Check size={16} />}</button>)}</div>
      <div className="preset-color-custom"><label><input type="color" aria-label={label} value={value} onChange={e => change(e.target.value)} /><span>Tùy chọn</span></label><input aria-label={`Mã màu: ${label}`} value={hex} maxLength={7} spellCheck={false} onChange={e => { setHex(e.target.value); if (/^#[0-9a-f]{6}$/i.test(e.target.value)) change(e.target.value); }} onBlur={() => { if (!/^#[0-9a-f]{6}$/i.test(hex)) setHex(value); }} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); if (/^#[0-9a-f]{6}$/i.test(hex)) choose(hex); } }} /></div>
    </section>}
  </div>;
}
