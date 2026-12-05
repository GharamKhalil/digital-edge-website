// العناصر العامة لجميع الصفحات: السياق، الأزرار، الترويسة، التذييل.
'use client';
import { ArrowUpLeft, ArrowUpRight, Bike, Building2, Code2, Factory, Store, Truck, ExternalLink, Globe, Headphones, HeartHandshake, Layers, LayoutDashboard, PackageCheck, PenTool, Play, Plus, Receipt, ShieldCheck, ShoppingBag, Smartphone, Workflow } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { brand } from '../../config/brand';
import { projectDemosEnabled } from '../../config/demo-access';
import { services } from '../../content/services';
import { projectKindKey } from '../../lib/project-display';
import type { Project } from '../../lib/types';
import {ProjectFrame} from '../components/ProjectFrame';
import Header from './Header';
import { PageTransition } from '../../animations/Interaction';
import {AssistantProvider} from '../../features/assistant/AssistantProvider';
import AssistantWidget from '../../features/assistant/AssistantWidget';
import {useSite} from './LanguageProvider';
export {useSite} from './LanguageProvider';
import { demoMeta } from '../../features/demos/demoMeta';
import Footer from './Footer';
// غلاف جميع الصفحات واللغة
export function Site({ children }: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const {lang, t} = useSite();
  return <AssistantProvider>
    <div dir={lang === 'ar' ? 'rtl' : 'ltr'} className={'site ' + lang}>
      <a className="skip" href="#main">
        {t('site.shell.skipContent')}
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
  </AssistantProvider>;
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
  const { pick } = useSite();
  return <span className="brand-logo">
    <img className="identity-mark" src={brand.logoVertical} width={1280} height={1280} alt="DIGITAL EDGE — ديجيتال إيدج"/>
    <span>
      <strong dir="ltr" style={{ maxWidth: 140 }}>
        {brand.name}
        <i>COMPANY</i>
      </strong>
      <small>
        {pick(brand.descriptor, brand.descriptorEn)}
      </small>
    </span>
  </span>;
}
function BackTop() { const { t } = useSite(); const [visible, setVisible] = useState(false); useEffect(() => { const fn = () => setVisible(window.scrollY > 700); window.addEventListener('scroll', fn); return () => window.removeEventListener('scroll', fn); }, []); return visible ? <button className="back-top" aria-label={t('site.shell.backToTop')} onClick={() => window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })}>↑</button> : null; }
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
        {t('site.shell.letSDiscussNext')}
      </h2>
      <p>
        {t('site.shell.tellUsAboutIdea')}
      </p>
    </div>
    <Button to="/project-builder">
      {t('common.startProject')}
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
export function ProjectCard({ project: p, onEnlarge }: {
  project: Project;
  onEnlarge?: () => void;
}) {
  const { lang, t, pick, href } = useSite();
  const canOpen = projectDemosEnabled || p.kind !== 'demo';
  const visual = <><span className="project-badge">{t(projectKindKey(p.kind))}</span>
    <ProjectFrame name={lang === 'ar' ? p.title : p.titleEn || p.title}><img width={900} height={600} src={p.cover} alt={lang === 'ar' ? p.title : p.titleEn || p.title} loading="lazy" /></ProjectFrame>
    {canOpen && <span className="project-open"><Arrow /></span>}</>;
  const visualClass = 'project-visual ' + (p.category === 'mobile-apps' ? 'mobile-visual' : '');
  return <article className="project-card">
    {canOpen ? <Link href={href('/work/' + p.slug)} className={visualClass}>{visual}</Link> : <div className={visualClass}>{visual}</div>}
    {onEnlarge && <button type="button" className="small-btn project-enlarge" aria-label={t('work.projectGallery.enlargeImage') + (lang === 'ar' ? p.title : p.titleEn || p.title)} onClick={event => {event.currentTarget.focus(); onEnlarge();}}>{t('work.projectGallery.enlargeImage2')}</button>}
    <div className="project-caption">
      <div>
        <small>
          {services.find(service => service.slug === p.category) ? pick(services.find(service => service.slug === p.category)!.ar, services.find(service => service.slug === p.category)!.en) : p.category.replaceAll('-', ' ')}
        </small>
        <h3>
          {canOpen ? <Link href={href('/work/' + p.slug)}>{lang === 'ar' ? p.title : p.titleEn || p.title}</Link> : (lang === 'ar' ? p.title : p.titleEn || p.title)}
        </h3>
        <p>
          {lang === 'ar' ? p.description : p.descriptionEn || p.description}
        </p>
        {p.scope && <p className="project-role">
          <strong>
            {t('site.shell.contribution')}
          </strong>
          {lang === 'ar' ? p.scope : p.scopeEn || p.scope}
        </p>}
      </div>
      {projectDemosEnabled && p.demo && Object.hasOwn(demoMeta, p.demo) && <Link className="try-link" href={href('/demos/' + p.demo)}>
        <Play size={13} />
        {t('site.shell.tryProject')}
      </Link>}
      {projectDemosEnabled && (!p.demo || !Object.hasOwn(demoMeta, p.demo)) && p.demoUrl && <a className="try-link" href={p.demoUrl} target="_blank" rel="noreferrer">
        {t('site.shell.tryProject')}
        <ExternalLink size={14} />
      </a>}
    </div>
  </article>;
}
