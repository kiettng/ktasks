import { Folder, Globe, BriefcaseBusiness, Code2, BookOpen, House, Heart, Target, Palette, Rocket, ShoppingBag, GraduationCap } from 'lucide-react';
import type { ProjectIconName } from '../lib/model';
export const ICON_LABELS: Record<ProjectIconName, string> = { folder: 'Thư mục', globe: 'Website', briefcase: 'Công việc', code: 'Lập trình', book: 'Sách', home: 'Nhà', heart: 'Sức khỏe', target: 'Mục tiêu', palette: 'Thiết kế', rocket: 'Khởi động', bag: 'Mua sắm', graduation: 'Học tập' };
const ICONS = { folder: Folder, globe: Globe, briefcase: BriefcaseBusiness, code: Code2, book: BookOpen, home: House, heart: Heart, target: Target, palette: Palette, rocket: Rocket, bag: ShoppingBag, graduation: GraduationCap };
export function ProjectIcon({ name = 'folder', color, size = 20 }: { name?: ProjectIconName; color?: string; size?: number }) {
  const Icon = ICONS[name] ?? Folder;
  return <Icon size={size} style={{ color }} aria-hidden="true" strokeWidth={1.8} />;
}
