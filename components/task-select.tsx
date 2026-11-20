'use client';
import { useCallback, useState, type ReactNode } from 'react';
import { Select } from 'radix-ui';
import { Check, ChevronDown, ChevronUp, Flag } from 'lucide-react';
import { solidColor } from '../lib/color-style';
import { PRIORITIES, type Task, type Priority } from '../lib/model';

interface Choice { value: string; label: string; color?: string }
interface Props {
  label: string; value: string; choices: Choice[]; change: (value: string) => void;
  priority?: boolean; clearLabel?: string; autoFocus?: boolean; control?: boolean; icon?: ReactNode; dot?: boolean;
}

/** A white option menu with individually colored labels, shared by task editors. */
export function TaskSelect({ label, value, choices, change, priority = false, clearLabel, autoFocus, control = false, icon, dot = false }: Props) {
  const [container, setContainer] = useState<Element | null>(null);
  const attach = useCallback((node: HTMLButtonElement | null) => {
    if (node) setContainer(node.closest('dialog') ?? node.closest('.focus-app') ?? document.body);
  }, []);
  const index = choices.findIndex(choice => choice.value === value);
  const selected = choices[index];
  const badge = (choice: Choice) => <span className="task-choice-label" style={choice.color ? solidColor(choice.color) : undefined}>
    {priority ? <Flag size={13} aria-hidden="true" /> : choice.color && <i aria-hidden="true" />}
    <span>{choice.label}</span>
  </span>;
  return <Select.Root value={index < 0 ? 'none' : String(index)} onValueChange={token => change(token === 'none' ? '' : choices[Number(token)].value)}>
    <Select.Trigger ref={attach} type="button" autoFocus={autoFocus} aria-label={label} data-value={value} className={`task-select-trigger ${priority ? 'is-priority' : 'is-category'} ${control ? 'is-control' : ''} ${selected?.color && !control ? 'has-color' : ''}`} style={selected?.color && !control ? solidColor(selected.color) : undefined}>
      {icon}
      <Select.Value>{selected ? <>{dot&&selected.color&&<i className="task-select-dot" aria-hidden="true"/>}{priority && <Flag size={13} aria-hidden="true" />}<span className="task-select-value">{selected.label}</span></> : <span className="task-select-value">{clearLabel ?? 'Chưa chọn'}</span>}</Select.Value>
      <Select.Icon asChild><ChevronDown size={13} aria-hidden="true" /></Select.Icon>
    </Select.Trigger>
    {container && <Select.Portal container={container}>
      <Select.Content className="task-select-menu" position="popper" align="start" sideOffset={6} collisionPadding={12} onEscapeKeyDown={e => e.stopPropagation()} onKeyDown={e => { if (e.key === 'Escape') e.stopPropagation(); }}>
        <Select.ScrollUpButton className="task-select-scroll"><ChevronUp size={16} /></Select.ScrollUpButton>
        <Select.Viewport className="task-select-options">
          {clearLabel && <Select.Item value="none" className="task-select-option"><Select.ItemText><span className="task-choice-empty">{clearLabel}</span></Select.ItemText><Select.ItemIndicator className="task-choice-check"><Check size={15} /></Select.ItemIndicator></Select.Item>}
          {choices.map((choice, i) => <Select.Item key={choice.value} value={String(i)} className="task-select-option" textValue={choice.label}>
            <Select.ItemText>{badge(choice)}</Select.ItemText><Select.ItemIndicator className="task-choice-check"><Check size={15} /></Select.ItemIndicator>
          </Select.Item>)}
        </Select.Viewport>
        <Select.ScrollDownButton className="task-select-scroll"><ChevronDown size={16} /></Select.ScrollDownButton>
      </Select.Content>
    </Select.Portal>}
  </Select.Root>;
}

export function PrioritySelect({ label, value, change, colors }: { label: string; value: Task['priority']; change: (value: Task['priority']) => void; colors?: Record<Priority,string> }) {
  return <TaskSelect label={label} value={value} choices={PRIORITIES.map(p => ({ value: p.id, label: p.label, color: colors?.[p.id] ?? p.color }))} priority change={value => change(value as Task['priority'])} />;
}
