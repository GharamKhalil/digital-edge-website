'use client';
// لوحة قائمة منسدلة على الكمبيوتر، تنكشف أسفل الهيدر. الفتح والإغلاق والتركيز تتحكم بها Header.tsx.
import {useMenuMotion} from '../../../animations/menu';
import type {NavMenu} from '../../../content/navigation';
import {MenuContent} from './MenuContent';

export function DesktopMenuPanel({menu, id, open, quiet, onNavigate, isCurrent}: {
  menu: NavMenu;
  id: string;
  open: boolean;
  /** التبديل من قائمة أخرى مفتوحة: تتابع الروابط فقط دون كشف اللوحة من جديد. */
  quiet: boolean;
  onNavigate: () => void;
  isCurrent: (href: string) => boolean;
}) {
  const {ref, shown} = useMenuMotion<HTMLDivElement>(open, quiet);
  return <div ref={ref} id={id} className={'me-dropdown me-dropdown--' + menu} data-menu-panel="" hidden={!shown}>
    <div className="container me-dropdown-inner">
      <MenuContent menu={menu} idPrefix={id} onNavigate={onNavigate} isCurrent={isCurrent}/>
    </div>
  </div>;
}
