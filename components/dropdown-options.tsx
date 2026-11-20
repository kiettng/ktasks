'use client';
import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { type Field } from '../lib/model';
import { solidColor } from '../lib/color-style';
import { ColorPicker, DROPDOWN_COLORS } from './color-picker';

export function DropdownOptions({ field, change, rename, origins, changeOrigins }: { field: Field; change: (patch: Partial<Field>) => void; rename: (original: string, next: string) => void; origins: string[]; changeOrigins: (origins: string[]) => void }) {
  const [title, setTitle] = useState('');
  const [color, setColor] = useState(DROPDOWN_COLORS[field.options.length % DROPDOWN_COLORS.length].value);
  const [error, setError] = useState('');
  const optionColor = (value: string) => field.rules.find(r => r.operator === 'eq' && r.value === value)?.color ?? '#64748b';
  function add() {
    const value = title.trim();
    if (!value || field.options.length >= 100) return;
    if (field.options.some(o => o.trim() === value)) { setError('Lựa chọn này đã tồn tại.'); return; }
    if (field.rules.length >= 100) { setError('Đã đạt giới hạn 100 quy tắc màu.'); return; }
    change({ options: [...field.options, value], rules: [{ operator: 'eq', value, color }, ...field.rules] });
    changeOrigins([...origins, '']);
    setTitle(''); setColor(DROPDOWN_COLORS[(field.options.length + 1) % DROPDOWN_COLORS.length].value); setError('');
  }
  return <fieldset className="dropdown-options-editor"><legend>Lựa chọn dropdown <span>{field.options.length}/100</span></legend>
    <p className="helper">Chọn màu ngay cạnh tên. Màu này hiển thị trên nhãn đã chọn.</p>
    <div className="dropdown-option-list">{field.options.map((option, index) => <div className="dropdown-option-row" key={index}>
      <ColorPicker label={`Màu lựa chọn ${index + 1}`} value={optionColor(option)} change={color => { const rules = field.rules.filter(r => !(r.operator === 'eq' && r.value === option)); if (rules.length < 100) change({ rules: [{ operator: 'eq', value: option, color }, ...rules] }); else setError('Đã đạt giới hạn 100 quy tắc màu.'); }} />
      <input type="text" required aria-label={`Tên lựa chọn ${index + 1}`} maxLength={100} value={option} onChange={e => { const value = e.target.value; if (origins[index]) rename(origins[index], value); change({ options: field.options.map((o, i) => i === index ? value : o), rules: field.rules.map(r => r.operator === 'eq' && r.value === option ? { ...r, value } : r) }); setError(''); }} />
      <span className="dropdown-option-preview" style={solidColor(optionColor(option))} aria-hidden="true">Aa</span>
      <button type="button" className="icon-button tiny" aria-label={`Xóa lựa chọn ${index + 1}`} title="Xóa lựa chọn" onClick={() => { change({ options: field.options.filter((_, i) => i !== index), rules: field.rules.filter(r => !(r.operator === 'eq' && r.value === option)) }); changeOrigins(origins.filter((_, i) => i !== index)); }}><X size={14} /></button>
    </div>)}</div>
    <div className="dropdown-option-row new-option">
      <ColorPicker label="Màu lựa chọn mới" value={color} change={setColor} />
      <input aria-label="Tên lựa chọn mới" placeholder="Thêm lựa chọn…" maxLength={100} value={title} onChange={e => { setTitle(e.target.value); setError(''); }} onKeyDown={e => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); add(); } }} />
      <button type="button" className="option-add-button" aria-label="Thêm lựa chọn" disabled={!title.trim() || field.options.length >= 100} onClick={add}><Plus size={15} />Thêm</button>
    </div>
    {error && <p role="alert" className="error-text">{error}</p>}
  </fieldset>;
}
