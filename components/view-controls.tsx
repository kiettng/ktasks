'use client';
import { useRef } from 'react';
import { Popover } from 'radix-ui';
import { ArrowDownUp, ChevronDown, Layers, X } from 'lucide-react';
import { TaskSelect } from './task-select';
import { viewFields, groupingFields, type ViewSettings } from '../lib/task-view';
import type { Project } from '../lib/model';

export function ViewControls({ project, settings, change }: { project?: Project; settings: ViewSettings; change: (patch: Partial<ViewSettings>) => void }) {
  const trigger = useRef<HTMLButtonElement>(null);
  const sortLabel = viewFields(project).find(f => f.value === settings.sort)?.label ?? 'Hạn hoàn thành';
  return <>
    <Popover.Root><Popover.Trigger ref={trigger} className="view-sort-trigger" aria-label="Thiết lập sắp xếp"><ArrowDownUp size={15} aria-hidden="true" /><span>{sortLabel}</span><span className="sort-direction-mark">{settings.direction === 'asc' ? '↑' : '↓'}</span><ChevronDown size={13} /></Popover.Trigger>
      <Popover.Portal container={trigger.current?.closest('.focus-app')}><Popover.Content className="view-sort-panel" sideOffset={7} collisionPadding={12} align="start">
        <header><strong>Sắp xếp công việc</strong><Popover.Close className="icon-button tiny" aria-label="Đóng sắp xếp"><X size={15}/></Popover.Close></header>
        <label><span>Cột sắp xếp</span><TaskSelect label="Sắp xếp theo" value={settings.sort} choices={viewFields(project)} change={sort => change({ sort })} control /></label>
        <label><span>Chiều sắp xếp</span><TaskSelect label="Chiều sắp xếp" value={settings.direction} choices={[{value:'asc',label:'Tăng dần'},{value:'desc',label:'Giảm dần'}]} change={direction => change({ direction: direction as 'asc'|'desc' })} control /></label>
        <p>Tự nhớ riêng cho dự án. Giá trị trống luôn ở cuối.</p>
      </Popover.Content></Popover.Portal>
    </Popover.Root>
    <div className="view-group-control"><TaskSelect label="Nhóm theo" value={settings.group} choices={groupingFields(project).map(f=>({...f,label:f.value==='none'?f.label:'Nhóm: '+f.label}))} change={group => change({ group })} control icon={<Layers size={14} aria-hidden="true" />} /></div>
  </>;
}
