'use client';
// الروابط الأساسية في navigation؛ الخدمات الفعلية في ServiceMegaMenu.
import Link from 'next/link';
import {usePathname,useSearchParams} from 'next/navigation';
import {useCallback,useEffect,useRef,useState} from 'react';
import {Globe,Menu,X,ChevronDown,MessageCircle} from 'lucide-react';
import {brand} from '../../config/brand';
import {mainNavigation} from '../../content/navigation';
import ContactPopover from './ContactPopover';
import ServiceMegaMenu from '../../features/services/ServiceMegaMenu';
import {useSite} from './Site';
import ThemeToggle from './ThemeToggle';
export default function Header(){
  const {t,href,lang}=useSite();
  const [contactOpen,setContactOpen]=useState(false);
  const contactTrigger=useRef<HTMLButtonElement>(null);
  const closeContact=useCallback(()=>setContactOpen(false),[]);
  const path=usePathname();const query=useSearchParams();const search=query.toString();
  const [open,setOpen]=useState(false);const [mega,setMega]=useState(false);const [mobileServices,setMobileServices]=useState(false);
  const toggle=useRef<HTMLButtonElement>(null);const servicesToggle=useRef<HTMLButtonElement>(null);const mobileToggle=useRef<HTMLButtonElement>(null);const root=useRef<HTMLElement>(null);
  function close(){setOpen(false);setMega(false);setMobileServices(false);setContactOpen(false)}
  const route=path+'?'+search;
  const [previousRoute,setPreviousRoute]=useState(route);
  if(previousRoute!==route){setPreviousRoute(route);close()}
  useEffect(()=>{
    if(!open&&!mega)return;
    function key(event:KeyboardEvent){
      if(event.key!=='Escape')return;
      if(mega){setMega(false);servicesToggle.current?.focus()}
      else if(mobileServices){setMobileServices(false);mobileToggle.current?.focus()}
      else{setOpen(false);toggle.current?.focus()}
    }
    function outside(event:PointerEvent){if(!root.current?.contains(event.target as Node))close()}
    const media=matchMedia('(min-width: 1280px)');const resize=()=>close();
    document.addEventListener('keydown',key);document.addEventListener('pointerdown',outside);media.addEventListener('change',resize);
    return()=>{document.removeEventListener('keydown',key);document.removeEventListener('pointerdown',outside);media.removeEventListener('change',resize)};
  },[open,mega,mobileServices]);
  const language=new URLSearchParams(search);language.set('lang',lang==='ar'?'en':'ar');
  const active=(url:string)=>url==='/'?path==='/':path===url||path.startsWith(url+'/')||(url==='/services'&&path.startsWith('/solutions'))||(url==='/about'&&path==='/process');
  function focusFirst(id:string){requestAnimationFrame(()=>document.getElementById(id)?.querySelector<HTMLAnchorElement>('a')?.focus())}
  function servicesButton(mobile:boolean){
    const expanded=mobile?mobileServices:mega;
    const id=mobile?'mobile-services-list':'desktop-services-list';
    return <button ref={mobile?mobileToggle:servicesToggle} type="button" className="services-expand" aria-label={t('عرض قائمة الخدمات','Show services menu')} aria-expanded={expanded} aria-controls={id}
      onClick={event=>{if(mobile)setMobileServices(!expanded);else setMega(!expanded);if(!expanded&&event.detail===0)focusFirst(id)}}
      onKeyDown={event=>{if(event.key==='ArrowDown'){event.preventDefault();if(mobile)setMobileServices(true);else setMega(true);focusFirst(id)}}}><ChevronDown size={17}/></button>;
  }
  function links(mobile=false){return mainNavigation.map(item=><div className="main-nav-item" key={item.url}>
    <div className="nav-item-row"><Link href={href(item.url)} onClick={close} className={active(item.url)?'is-current':''} aria-current={active(item.url)?'page':undefined}>{t(item.ar,item.en)}</Link>{item.url==='/services'&&servicesButton(mobile)}</div>
    {mobile&&item.url==='/services'&&mobileServices&&<ServiceMegaMenu id="mobile-services-list" onNavigate={close}/>}
  </div>)}
  return <header ref={root} className={'me-header me-header--'+brand.headerStyle}>
    <div className="container me-header-row">
      <Link className="me-header-brand" href={href('/')} aria-label={t('ديجيتال إيدج — الرئيسية','Digital Edge — Home')}><img className="identity-mark" src={brand.logo} width={2172} height={724} alt="DIGITAL EDGE — ديجيتال إيدج"/></Link>
      <nav className="me-desktop-nav" aria-label={t('التنقل الرئيسي','Main navigation')}>{links()}</nav>
      <div className="me-header-tools">
        <Link className="me-language" href={path+'?'+language.toString()} aria-label={t('Switch to English','التبديل إلى العربية')}><Globe size={18}/><span>{lang==='ar'?'EN':'ع'}</span></Link>
        <ThemeToggle/>
        <button ref={contactTrigger} className="header-chat" type="button" aria-haspopup="dialog" aria-controls="contact-options" aria-expanded={contactOpen} onClick={()=>{setOpen(false);setMega(false);setMobileServices(false);setContactOpen(!contactOpen)}} aria-label={t('وسائل التواصل','Contact channels')}><MessageCircle size={21}/></button>
        {contactOpen&&<ContactPopover onClose={closeContact} trigger={contactTrigger}/>}
        <Link className="me-project" href={href('/project-builder')}>{t('ابدأ مشروعك','Start a project')}</Link>
        <button ref={toggle} type="button" className="me-menu-toggle" onClick={()=>{setOpen(!open);setMega(false)}} aria-expanded={open} aria-controls="me-mobile-navigation" aria-label={open?t('إغلاق القائمة','Close menu'):t('فتح القائمة','Open menu')}>{open?<X size={23}/>:<Menu size={23}/>}</button>
      </div>
    </div>
    {mega&&<div className="desktop-mega-wrap container"><ServiceMegaMenu id="desktop-services-list" onNavigate={close}/></div>}
    {open&&<nav id="me-mobile-navigation" className="me-mobile-nav" aria-label={t('قائمة الجوال','Mobile navigation')}>{links(true)}<Link className="me-project-mobile" href={href('/project-builder')} onClick={close}>{t('ابدأ مشروعك','Start a project')}</Link></nav>}
  </header>;
}
