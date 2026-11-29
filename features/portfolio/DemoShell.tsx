'use client';
// Full-screen host for a portfolio demo with a small, unobtrusive company toolbar:
// back to the company site, language, reset sample data, full screen and "request similar".
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, ArrowRight, ChevronDown, ChevronUp, Languages, Maximize2, Minimize2, RotateCcw, Send } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { portfolioProjectBySlug } from '../../content/portfolio/projects';
import { clearDemo, type DemoLang } from './demoKit';
import { reactDemos } from './demoRegistry';
import { safeStaticDemoSrc } from './demo-source';

export function DemoShell({ slug }: { slug: string }) {
  const project = portfolioProjectBySlug(slug)!;
  const params = useSearchParams();
  const router = useRouter();
  const lang: DemoLang = params.get('lang') === 'en' ? 'en' : 'ar';
  const t = (a: string, b: string) => lang === 'ar' ? a : b;
  const [run, setRun] = useState(0);
  const [full, setFull] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [toast, setToast] = useState('');
  const frame = useRef<HTMLIFrameElement>(null);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const sync = () => setFull(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);
  useEffect(() => { document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'; document.title = `${project.name[lang]} — ${t('تجربة مباشرة', 'Live demo')} | DIGITAL EDGE`; });
  const q = lang === 'en' ? '?lang=en' : '';
  function reset() {
    clearDemo(slug);
    try { const w = frame.current?.contentWindow; w?.sessionStorage.clear(); Object.keys(w?.localStorage || {}).filter(k => k.startsWith('jamalak')).forEach(k => w?.localStorage.removeItem(k)); } catch { /* cross-origin */ }
    setRun(r => r + 1);
    setToast(t('أُعيد ضبط البيانات التجريبية.', 'Sample data has been reset.'));
    setTimeout(() => setToast(''), 2600);
  }
  async function fullscreen() {
    try { if (document.fullscreenElement) await document.exitFullscreen(); else await root.current?.requestFullscreen(); }
    catch { setToast(t('ملء الشاشة غير مدعوم في هذا المتصفح.', 'Full screen is not supported here.')); setTimeout(() => setToast(''), 2600); }
  }
  const Back = lang === 'ar' ? ArrowRight : ArrowLeft;
  const App = reactDemos[slug];
  const demo = project.demo;
  // مصدر مسموح فقط (ملف تجربة محلي)؛ غير ذلك لا يُضمَّن (المرحلة 09).
  const staticSrc = demo?.kind === 'static' ? safeStaticDemoSrc(demo.src) : null;
  return <div ref={root} className={'demo-shell ' + (collapsed ? 'bar-collapsed' : '')} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
    <div className="demo-bar" role="toolbar" aria-label={t('شريط التجربة', 'Demo toolbar')}>
      {!collapsed && <>
        <Link className="demo-bar-brand" href={'/work/concepts/' + slug + q}><Back size={15} /><span>DIGITAL EDGE</span></Link>
        <span className="demo-bar-name"><i style={{ background: project.identity.colors[2] || project.identity.colors[0] }} />{project.name[lang]}<small>{t('نموذج تطبيقي · بيانات تجريبية', 'Concept demo · sample data')}</small></span>
        <div className="demo-bar-actions">
          <button onClick={() => router.replace(`/demos/${slug}${lang === 'ar' ? '?lang=en' : ''}`)} aria-label={t('تبديل اللغة', 'Switch language')}><Languages size={15} /><span>{lang === 'ar' ? 'EN' : 'ع'}</span></button>
          <button onClick={reset}><RotateCcw size={15} /><span>{t('إعادة الضبط', 'Reset')}</span></button>
          <button onClick={fullscreen}>{full ? <Minimize2 size={15} /> : <Maximize2 size={15} />}<span>{full ? t('إنهاء ملء الشاشة', 'Exit full screen') : t('ملء الشاشة', 'Full screen')}</span></button>
          <Link className="primary" href={`/project-builder?reference=${slug}&service=${project.service}${lang === 'en' ? '&lang=en' : ''}`}><Send size={15} /><span>{t('اطلب مشروعًا مشابهًا', 'Request similar')}</span></Link>
        </div>
      </>}
      <button className="demo-bar-toggle" onClick={() => setCollapsed(c => !c)} aria-label={collapsed ? t('إظهار الشريط', 'Show toolbar') : t('إخفاء الشريط', 'Hide toolbar')} aria-expanded={!collapsed}>{collapsed ? <ChevronDown size={15} /> : <ChevronUp size={15} />}</button>
    </div>
    <div className="demo-stage">
      {/* sandbox: تشغيل سكربت التجربة وتخزينها المحلي فقط؛ لا تنقل في الصفحة الأم ولا نوافذ ولا ميكروفون (التجربة لا تحتاجه). */}
      {staticSrc && <iframe key={run} ref={frame} src={staticSrc + (lang === 'en' ? '?lang=en' : '')} title={project.name[lang]} sandbox="allow-scripts allow-same-origin" allow="fullscreen" referrerPolicy="same-origin" />}
      {demo?.kind === 'static' && !staticSrc && <p className="demo-app-loading" role="status">{t('هذه التجربة غير متاحة حاليًا.', 'This demo is not available right now.')}</p>}
      {demo?.kind === 'react' && App && <App key={run + lang} lang={lang} slug={slug} />}
    </div>
    {toast && <div className="demo-toast" role="status">{toast}</div>}
  </div>;
}
