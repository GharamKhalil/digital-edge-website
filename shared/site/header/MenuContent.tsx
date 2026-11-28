'use client';
// محتوى قائمة منسدلة واحدة (الخدمات أو القطاعات أو الأعمال)، مشترك بين لوحة الكمبيوتر وقسم الجوال.
// data-menu-item: العناصر التي تتتابع عند فتح القائمة (animations/menu.ts).
// البيانات من content/navigation-menus.ts؛ لتعديل نص خدمة أو قطاع عدّل سجله لا هذا الملف.
import Link from 'next/link';
import {navigationMenus} from '../../../content/navigation-menus';
import type {NavMenu} from '../../../content/navigation';
import {Arrow, Icon, useSite} from '../Site';

export function MenuContent({menu, idPrefix, onNavigate, isCurrent}: {
  menu: NavMenu;
  idPrefix: string;
  onNavigate: () => void;
  isCurrent: (href: string) => boolean;
}) {
  const {lang, href} = useSite();
  const content = navigationMenus[menu];
  return <>
    <div className="menu-head" data-menu-item="">
      <strong>{content.heading[lang]}</strong>
      <Link className="menu-all" href={href(content.all.href)} onClick={onNavigate} aria-current={isCurrent(content.all.href) ? 'page' : undefined}>{content.all.label[lang]}<Arrow/></Link>
    </div>
    <div className={'menu-groups menu-groups--' + menu}>
      {content.groups.map(group => {
        const titleId = idPrefix + '-' + group.id;
        return <div className={'menu-group menu-group--' + group.id} key={group.id}>
          {group.title && <p className="menu-group-title" id={titleId} data-menu-item="">{group.title[lang]}</p>}
          <ul aria-labelledby={group.title ? titleId : undefined}>
            {group.links.map(link => <li key={link.href} data-menu-item="">
              <Link className="menu-link" href={href(link.href)} onClick={onNavigate} aria-current={isCurrent(link.href) ? 'page' : undefined}>
                <Icon name={link.icon} size={20}/>
                <span><strong>{link.title[lang]}</strong>{link.description && <small>{link.description[lang]}</small>}</span>
              </Link>
            </li>)}
          </ul>
        </div>;
      })}
    </div>
  </>;
}
