'use client';
// قائمة الجوال والأجهزة اللوحية (أقل من 1280px): لوحة تملأ الشاشة أسفل الهيدر، وأقسام قابلة للتوسيع للخدمات والقطاعات والأعمال.
// الفتح والإغلاق وEscape والتركيز تتحكم بها Header.tsx؛ هنا المحتوى وقفل تمرير الخلفية أثناء الفتح فقط.
import {ChevronDown} from 'lucide-react';
import Link from 'next/link';
import {useEffect, useState} from 'react';
import {useMenuMotion} from '../../../animations/menu';
import {contactNavigation, mainNavigation, type NavMenu} from '../../../content/navigation';
import {useSite} from '../Site';
import {MenuContent} from './MenuContent';

export const MOBILE_MENU_ID = 'me-mobile-navigation';

export function MobileMenu({open, onNavigate, isActive, isCurrent}: {
  open: boolean;
  onNavigate: () => void;
  isActive: (url: string) => boolean;
  isCurrent: (href: string) => boolean;
}) {
  const {t, pick, lang, href} = useSite();
  const {ref, shown} = useMenuMotion<HTMLElement>(open);
  const [section, setSection] = useState<NavMenu | null>(null);
  // كل فتح جديد يبدأ بالأقسام مطوية.
  const [wasOpen, setWasOpen] = useState(open);
  if (wasOpen !== open) { setWasOpen(open); if (open) setSection(null); }
  // يمنع تمرير الصفحة خلف القائمة أثناء فتحها فقط. overflow على <html> يحفظ موضع التمرير كما هو.
  // scrollbar-gutter يُحجز فقط إن كان شريط التمرير يأخذ مساحة فعلًا (أجهزة بشريط ظاهر)؛ مع الأشرطة العائمة
  // (الجوال وmacOS) يضيف حجزه 15px فيضيق عرض الصفحة وتتحرك (اختبار في header.spec.ts).
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const previous = {overflow: root.style.overflow, gutter: root.style.scrollbarGutter};
    const scrollbarTakesSpace = window.innerWidth - root.clientWidth > 0;
    root.style.overflow = 'hidden';
    if (scrollbarTakesSpace) root.style.scrollbarGutter = 'stable';
    return () => { root.style.overflow = previous.overflow; root.style.scrollbarGutter = previous.gutter; };
  }, [open]);
  return <nav ref={ref} id={MOBILE_MENU_ID} className="me-mobile-nav" aria-label={t('site.mobileMenu.mobileNavigation')} data-menu-panel="" hidden={!shown}>
    <ul className="mobile-nav-list">
      {mainNavigation.map(item => {
        const active = isActive(item.url);
        const sectionId = item.menu && 'mobile-' + item.menu + '-list';
        return <li key={item.url} className="mobile-nav-item" data-menu-item="">
          <div className="nav-item-row">
            <Link href={href(item.url)} onClick={onNavigate} className={active ? 'is-current' : ''} aria-current={active ? (isCurrent(item.url) ? 'page' : 'true') : undefined}>{item[lang]}</Link>
            {item.menu && <button type="button" className="menu-expand" data-menu={item.menu} aria-expanded={section === item.menu} aria-controls={sectionId}
              aria-label={t('site.mobileMenu.showMenu', {item: pick(item.ar, item.en)})} onClick={() => setSection(section === item.menu ? null : item.menu!)}><ChevronDown size={20}/></button>}
          </div>
          {item.menu && <MobileSection id={sectionId!} menu={item.menu} open={open && section === item.menu} onNavigate={onNavigate} isCurrent={isCurrent}/>}
        </li>;
      })}
      <li className="mobile-nav-item" data-menu-item="">
        <div className="nav-item-row">
          <Link href={href(contactNavigation.url)} onClick={onNavigate} className={isActive(contactNavigation.url) ? 'is-current' : ''} aria-current={isActive(contactNavigation.url) ? 'page' : undefined}>{contactNavigation[lang]}</Link>
        </div>
      </li>
    </ul>
    <div className="mobile-nav-foot" data-menu-item="">
      <Link className="me-project-mobile" href={href('/project-builder')} onClick={onNavigate}>{t('common.startProject')}</Link>
    </div>
  </nav>;
}

function MobileSection({id, menu, open, onNavigate, isCurrent}: {id: string; menu: NavMenu; open: boolean; onNavigate: () => void; isCurrent: (href: string) => boolean}) {
  const {ref, shown} = useMenuMotion<HTMLDivElement>(open, true);
  return <div ref={ref} id={id} className={'mobile-submenu mobile-submenu--' + menu} data-menu-panel="" hidden={!shown}>
    <MenuContent menu={menu} idPrefix={id} onNavigate={onNavigate} isCurrent={isCurrent}/>
  </div>;
}
