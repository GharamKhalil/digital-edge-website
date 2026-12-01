'use client';
// الهيدر: الشعار، التنقل الرئيسي وقوائمه المنسدلة، اللغة، الوضع، وسائل التواصل، ابدأ مشروعك، وقائمة الجوال.
// عناصر التنقل في content/navigation.ts، ومحتوى القوائم في content/navigation-menus.ts (مشتق من السجلات)،
// واللوحات في ./header، والحركة في animations/menu.ts. القوائم تفتح بالنقر ولوحة المفاتيح لا بالمرور وحده.
import Link from 'next/link';
import {usePathname,useSearchParams} from 'next/navigation';
import {useCallback,useEffect,useRef,useState} from 'react';
import {Globe,Menu,X,ChevronDown,MessageCircle} from 'lucide-react';
import {brand} from '../../config/brand';
import {mainNavigation,type NavMenu} from '../../content/navigation';
import ContactPopover from './ContactPopover';
import {DesktopMenuPanel} from './header/DesktopMenuPanel';
import {MobileMenu,MOBILE_MENU_ID} from './header/MobileMenu';
import {useSite} from './Site';
import {languageCookie,switchLanguageHref} from './language';
import ThemeToggle from './ThemeToggle';

/** يطابق نقطة التحول في Header.css: فوقها تنقل الكمبيوتر، وتحتها قائمة الجوال. */
const DESKTOP='(min-width: 1100px)';
const menus=mainNavigation.flatMap(item=>item.menu?[item.menu]:[]);
type MenuState={current:NavMenu|null;previous:NavMenu|null};

export default function Header(){
  const {t, pick,href,lang}=useSite();
  const path=usePathname();const query=useSearchParams();const search=query.toString();
  const [contactOpen,setContactOpen]=useState(false);
  const contactTrigger=useRef<HTMLButtonElement>(null);
  const closeContact=useCallback(()=>setContactOpen(false),[setContactOpen]);
  const [menu,setMenu]=useState<MenuState>({current:null,previous:null});
  const [mobileOpen,setMobileOpen]=useState(false);
  const [scrolled,setScrolled]=useState(false);
  const root=useRef<HTMLElement>(null);const mobileToggle=useRef<HTMLButtonElement>(null);
  const menuButtons=useRef<Partial<Record<NavMenu,HTMLButtonElement|null>>>({});
  const openMenu=(next:NavMenu|null)=>setMenu(state=>state.current===next?state:{current:next,previous:state.current});
  function closeMenus(){openMenu(null);setMobileOpen(false)}
  function close(){closeMenus();setContactOpen(false)}
  // أي تنقل (مسار أو لغة أو تصنيف) يغلق القوائم.
  const route=path+'?'+search;
  const [previousRoute,setPreviousRoute]=useState(route);
  if(previousRoute!==route){setPreviousRoute(route);close()}
  const openKey=menu.current;const anyOpen=openKey!==null||mobileOpen;
  useEffect(()=>{
    if(!anyOpen)return;
    const header=root.current;
    // داخل المؤثر: دوال التعيين ثابتة، فلا يُعاد تسجيل المستمعين مع كل رسم.
    const closeAll=()=>{setMenu(state=>state.current===null?state:{current:null,previous:state.current});setMobileOpen(false)};
    function key(event:KeyboardEvent){
      if(event.key!=='Escape')return;
      // preventScroll: الهيدر ظاهر دائمًا، وfocus() على عنصر داخل هيدر sticky يحرّك الصفحة في Chromium (كما في ContactPopover).
      if(openKey){menuButtons.current[openKey]?.focus({preventScroll:true});closeAll()}
      else{setMobileOpen(false);mobileToggle.current?.focus({preventScroll:true})}
    }
    function outside(event:PointerEvent){if(!header?.contains(event.target as Node))closeAll()}
    // خروج التركيز من الهيدر بلوحة المفاتيح يغلق القائمة، فلا تبقى مفتوحة فوق محتوى يتصفحه المستخدم.
    function focusOut(event:FocusEvent){const next=event.relatedTarget as Node|null;if(next&&!header?.contains(next))closeAll()}
    const media=matchMedia(DESKTOP);
    document.addEventListener('keydown',key);document.addEventListener('pointerdown',outside);header?.addEventListener('focusout',focusOut);media.addEventListener('change',closeAll);
    return()=>{document.removeEventListener('keydown',key);document.removeEventListener('pointerdown',outside);header?.removeEventListener('focusout',focusOut);media.removeEventListener('change',closeAll)};
  },[anyOpen,openKey]);
  // تغير خلفية خفيف بعد بدء التمرير؛ الارتفاع ثابت فلا يقفز المحتوى ولا تتغير إزاحة الروابط الداخلية.
  useEffect(()=>{
    let frame=0;
    const update=()=>{frame=0;setScrolled(window.scrollY>8)};
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(update)};
    schedule();window.addEventListener('scroll',schedule,{passive:true});
    return()=>{window.removeEventListener('scroll',schedule);cancelAnimationFrame(frame)};
  },[]);
  // التبديل تحميل كامل برابط ?lang صريح: يحفظه الخادم في Cookie ويرسم الصفحة كلها باللغة والاتجاه الجديدين.
  const target=lang==='ar'?'en':'ar';
  const isActive=(url:string)=>url==='/'?path==='/':path===url||path.startsWith(url+'/')||(url==='/services'&&path.startsWith('/solutions'))||(url==='/about'&&path==='/process');
  /** رابط داخل قائمة يطابق الصفحة الحالية بالضبط (المسار والتصنيف). روابط الأقسام (#) لا تُعلَّم. */
  const isCurrent=(target:string)=>{
    if(target.includes('#'))return false;
    const [pathname,params='']=target.split('?');
    return pathname===path&&(new URLSearchParams(params).get('category')||null)===(query.get('category')||null);
  };
  function focusFirst(id:string){requestAnimationFrame(()=>document.getElementById(id)?.querySelector<HTMLAnchorElement>('a')?.focus({preventScroll:true}))}
  function toggleMenu(key:NavMenu,keyboard:boolean){
    const opening=openKey!==key;
    setContactOpen(false);openMenu(opening?key:null);
    if(opening&&keyboard)focusFirst('desktop-'+key+'-menu');
  }
  return <header ref={root} className={'me-header me-header--'+brand.headerStyle} data-scrolled={scrolled?'true':undefined}>
    <div className="container me-header-row">
      <Link className="me-header-brand" href={href('/')} aria-label={t('site.header.digitalEdgeHome')}><img className="identity-mark" src={brand.logo} width={2172} height={724} alt="DIGITAL EDGE — ديجيتال إيدج"/></Link>
      <nav className="me-desktop-nav" aria-label={t('site.header.mainNavigation')}>
        <ul className="me-nav-list">
          {mainNavigation.map(item=>{
            const active=isActive(item.url);const expanded=!!item.menu&&openKey===item.menu;
            return <li key={item.url} className={'me-nav-item'+(item.menu?' has-menu':'')+(expanded?' is-open':'')}>
              <Link className={'me-nav-link'+(active?' is-current':'')} href={href(item.url)} onClick={close} aria-current={active?(isCurrent(item.url)?'page':'true'):undefined}>{item[lang]}</Link>
              {item.menu&&<button ref={element=>{menuButtons.current[item.menu!]=element}} type="button" className="menu-expand" data-menu={item.menu}
                aria-expanded={expanded} aria-controls={'desktop-'+item.menu+'-menu'} aria-label={t('site.header.showMenu', {item: pick(item.ar, item.en)})}
                onClick={event=>toggleMenu(item.menu!,event.detail===0)}
                onKeyDown={event=>{if(event.key==='ArrowDown'){event.preventDefault();setContactOpen(false);openMenu(item.menu!);focusFirst('desktop-'+item.menu+'-menu')}}}><ChevronDown size={16}/></button>}
            </li>;
          })}
        </ul>
        {menus.map(key=><DesktopMenuPanel key={key} menu={key} id={'desktop-'+key+'-menu'} open={openKey===key}
          quiet={openKey===key?menu.previous!==null&&menu.previous!==key:openKey!==null} onNavigate={close} isCurrent={isCurrent}/>)}
      </nav>
      <div className="me-header-tools">
        <a className="me-language" href={switchLanguageHref(path,search,target)} hrefLang={target} lang={target} onClick={()=>{document.cookie=languageCookie(target)}} aria-label={t('site.header.switchLanguage')}><Globe size={18}/><span>{t('site.header.languageShort')}</span></a>
        <ThemeToggle/>
        <button ref={contactTrigger} className="header-chat" type="button" aria-haspopup="dialog" aria-controls="contact-options" aria-expanded={contactOpen} onClick={()=>{closeMenus();setContactOpen(!contactOpen)}} aria-label={t('site.header.contactChannels')}><MessageCircle size={21}/></button>
        {contactOpen&&<ContactPopover onClose={closeContact} trigger={contactTrigger}/>}
        <Link className="me-project" href={href('/project-builder')}>{t('common.startProject')}</Link>
        <button ref={mobileToggle} type="button" className="me-menu-toggle" onClick={()=>{openMenu(null);setContactOpen(false);setMobileOpen(!mobileOpen)}} aria-expanded={mobileOpen} aria-controls={MOBILE_MENU_ID} aria-label={mobileOpen?t('site.header.closeMenu'):t('site.header.openMenu')}>{mobileOpen?<X size={23}/>:<Menu size={23}/>}</button>
      </div>
    </div>
    <MobileMenu open={mobileOpen} onNavigate={close} isActive={isActive} isCurrent={isCurrent}/>
  </header>;
}
