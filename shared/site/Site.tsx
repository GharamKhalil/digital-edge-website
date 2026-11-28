// العناصر العامة لجميع الصفحات: السياق، الأزرار، الترويسة، التذييل.
'use client';
import { ArrowUpLeft, ArrowUpRight, Bike, Building2, Code2, Factory, Store, Truck, ExternalLink, Globe, Headphones, HeartHandshake, Layers, LayoutDashboard, PackageCheck, PenTool, Play, Plus, Receipt, ShieldCheck, ShoppingBag, Smartphone, Workflow } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { createContext, useContext, useEffect, useState } from 'react';
import { brand } from '../../config/brand';
import { services } from '../../content/services';
import { projectKind } from '../../lib/project-display';
import type { Lang, Project } from '../../lib/types';
import Header from './Header';
import { PageTransition } from '../../animations/Interaction';
import {AssistantProvider} from '../../features/assistant/AssistantProvider';
import AssistantWidget from '../../features/assistant/AssistantWidget';
import {LANGUAGE_STORAGE_KEY} from './language';
import { demoMeta } from '../../features/demos/demoMeta';
import Footer from './Footer';
const Ctx = createContext<{
  lang: Lang;
  t: (a: string, b: string) => string;
  href: (s: string) => string;
}>({ lang: 'ar', t: a => a, href: s => s });
export const useSite = () => useContext(Ctx);
// غلاف جميع الصفحات واللغة
export function Site({ children }: {
  children: React.ReactNode;
}) {
  const q = useSearchParams();
  const pathname = usePathname();
  const lang: Lang = q.get('lang') === 'en' ? 'en' : 'ar';
  const t = (a: string, b: string) => lang === 'ar' ? a : b;
  const href = (s: string) => {
    const [path, hash] = s.split('#');
    const [pathname, search] = path.split('?');
    const params = new URLSearchParams(search);
    if (lang === 'en')
      params.set('lang', 'en');
    return pathname + (params.size ? '?' + params.toString() : '') + (hash ? '#' + hash : '');
  };
  useEffect(()=>{document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';try{localStorage.setItem(LANGUAGE_STORAGE_KEY,lang)}catch{}},[lang]);
  return <Ctx.Provider value={{ lang, t, href }}><AssistantProvider>
    <div dir={lang === 'ar' ? 'rtl' : 'ltr'} className={'site ' + lang}>
      <a className="skip" href="#main">
        {t('انتقل إلى المحتوى', 'Skip to content')}
      </a>
      <Header />
      <main id="main">
        {/* انتقال قصير بين الصفحات عند التنقل الداخلي فقط (تغيّر المسار، لا اللغة أو التصفية)؛ لا يعمل عند التحميل الأول. */}
        <PageTransition routeKey={pathname}>{children}</PageTransition>
      </main>
      <Footer />
      <BackTop />
      <AssistantWidget/>
    </div>
  </AssistantProvider></Ctx.Provider>;
}
export function Icon({ name, size = 24 }: {
  name: string;
  size?: number;
}) { const all: Record<string, typeof Globe> = { Bike, Building2, HeartHandshake, Factory, Store, Truck, Globe, ShoppingBag, Smartphone, LayoutDashboard, Receipt, Workflow, PenTool, PackageCheck, Headphones, Layers, Code2, ShieldCheck }; const I = all[name] || Layers; return <I size={size} strokeWidth={1.6} />; }
export function Arrow() { const { lang } = useSite(); return lang === 'ar' ? <ArrowUpLeft size={18} /> : <ArrowUpRight size={18} />; }
export function Button({ children, to, secondary = false, className = '' }: {
  children: React.ReactNode;
  to: string;
  secondary?: boolean;
  className?: string;
}) {
  const { href } = useSite();
  return <Link href={href(to)} className={`btn ${secondary ? 'secondary' : ''} ${className}`}>
    {children}
    <Arrow />
  </Link>;
}
// الشعار العام للتذييل
export function Logo() {
  const { t } = useSite();
  return <span className="brand-logo">
    <img className="identity-mark" src={brand.logoVertical} width={1280} height={1280} alt="DIGITAL EDGE — ديجيتال إيدج"/>
    <span>
      <strong dir="ltr" style={{ maxWidth: 140 }}>
        {brand.name}
        <i>COMPANY</i>
      </strong>
      <small>
        {t(brand.descriptor, 'Digital & creative solutions')}
      </small>
    </span>
  </span>;
}
function BackTop() { const [visible, setVisible] = useState(false); useEffect(() => { const fn = () => setVisible(window.scrollY > 700); window.addEventListener('scroll', fn); return () => window.removeEventListener('scroll', fn); }, []); return visible ? <button className="back-top" aria-label="العودة للأعلى / Back to top" onClick={() => window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })}>↑</button> : null; }
export function Eyebrow({ children, dark = false }: {
  children: React.ReactNode;
  dark?: boolean;
}) {
  return <div className={'eyebrow ' + (dark ? 'light' : '')}>
    <span />
    {children}
  </div>;
}
export function SectionHeading({ label, title, desc, action }: {
  label: string;
  title: string;
  desc?: string;
  action?: {
    text: string;
    url: string;
  };
}) {
  return <div className="section-heading">
    <div>
      <Eyebrow>
        {label}
      </Eyebrow>
      <h2>
        {title}
      </h2>
      {desc && <p>
        {desc}
      </p>}
    </div>
    {action && <Button to={action.url} secondary>
      {action.text}
    </Button>}
  </div>;
}
// عنوان الصفحة الداخلية
export function PageHero({ label, title, desc, asset }: {
  label: string;
  title: string;
  desc: string;
  asset?: string;
}) {
  return <section className={'page-hero ' + (asset ? 'has-asset' : '')}>
    <div className="container">
      <div>
        <Eyebrow>
          {label}
        </Eyebrow>
        <h1>
          {title}
        </h1>
        <p>
          {desc}
        </p>
      </div>
      {asset && <img src={'/assets/' + asset + '.webp'} alt="" className="page-hero-image" />}
    </div>
  </section>;
}
// دعوة بدء المشروع المشتركة
export function CTA() {
  const { t } = useSite();
  return <section className="container cta">
    <div>
      <h2>
        {t('لنناقش مشروعك القادم', 'Let’s discuss your next project')}
      </h2>
      <p>
        {t('شاركنا فكرتك أو التحدي الذي تواجهه لنحدد الخطوة التالية.', 'Tell us about your idea or challenge and we’ll define the next step.')}
      </p>
    </div>
    <Button to="/project-builder">
      {t('ابدأ مشروعك', 'Start a project')}
    </Button>
  </section>;
}
export function Faq({ items }: {
  items: {
    q: string;
    a: string;
  }[];
}) {
  return <div className="faq">
    {items.map((i, n) => <details key={n}>
      <summary>
        {i.q}
        <Plus size={19} />
      </summary>
      <p>
        {i.a}
      </p>
    </details>)}
  </div>;
}
// بطاقة العمل والرابط التجريبي
export function ProjectCard({ project: p }: {
  project: Project;
}) {
  const { lang, t, href } = useSite();
  return <article className="project-card">
    <Link href={href('/work/' + p.slug)} className={'project-visual ' + (p.category === 'mobile-apps' ? 'mobile-visual' : '')}>
      <span className="project-badge">
        {t(...projectKind(p.kind))}
      </span>
      <img width={900} height={600} src={p.cover} alt={lang === 'ar' ? p.title : p.titleEn || p.title} loading="lazy" />
      <span className="project-open">
        <Arrow />
      </span>
    </Link>
    <div className="project-caption">
      <div>
        <small>
          {services.find(service => service.slug === p.category) ? t(services.find(service => service.slug === p.category)!.ar, services.find(service => service.slug === p.category)!.en) : p.category.replaceAll('-', ' ')}
        </small>
        <h3>
          <Link href={href('/work/' + p.slug)}>
            {lang === 'ar' ? p.title : p.titleEn || p.title}
          </Link>
        </h3>
        <p>
          {lang === 'ar' ? p.description : p.descriptionEn || p.description}
        </p>
        {p.scope && <p className="project-role">
          <strong>
            {t('دورنا: ', 'Our contribution: ')}
          </strong>
          {p.scope}
        </p>}
      </div>
      {p.demo && Object.hasOwn(demoMeta, p.demo) && <Link className="try-link" href={href('/demos/' + p.demo)}>
        <Play size={13} />
        {t('جرّب المشروع', 'Try project')}
      </Link>}
      {(!p.demo || !Object.hasOwn(demoMeta, p.demo)) && p.demoUrl && <a className="try-link" href={p.demoUrl} target="_blank" rel="noreferrer">
        {t('جرّب المشروع', 'Try project')}
        <ExternalLink size={14} />
      </a>}
    </div>
  </article>;
}
