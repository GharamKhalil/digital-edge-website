'use client';
// Full-screen host for a portfolio demo with a small, unobtrusive company toolbar:
// back to the company site, language, reset sample data, full screen and "request similar".
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ChevronDown, ChevronUp, Languages, Maximize2, Minimize2, RotateCcw, Send } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { portfolioProjectBySlug } from '../../content/portfolio/projects';
import { clearDemo } from './demoKit';
import {useSite} from '../../shared/site/LanguageProvider';
import {languageCookie} from '../../shared/site/language';
import { reactDemos } from './demoRegistry';
import { safeStaticDemoSrc } from './demo-source';

export function DemoShell({ slug }: { slug: string }) {
  const project = portfolioProjectBySlug(slug)!;
  const {lang, t} = useSite();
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
  const q = lang === 'en' ? '?lang=en' : '';
  function reset() {
    clearDemo(slug);
    try { const w = frame.current?.contentWindow; w?.sessionStorage.clear(); Object.keys(w?.localStorage || {}).filter(k => k.startsWith('jamalak')).forEach(k => w?.localStorage.removeItem(k)); } catch { /* cross-origin */ }
    setRun(r => r + 1);
    setToast(t('portfolio.demoShell.sampleDataHasBeen'));
    setTimeout(() => setToast(''), 2600);
  }
  async function fullscreen() {
    try { if (document.fullscreenElement) await document.exitFullscreen(); else await root.current?.requestFullscreen(); }
    catch { setToast(t('portfolio.demoShell.fullScreenSupported')); setTimeout(() => setToast(''), 2600); }
  }
  const Back = lang === 'ar' ? ArrowRight : ArrowLeft;
  const App = reactDemos[slug];
  const demo = project.demo;
  // مصدر مسموح فقط (ملف تجربة محلي)؛ غير ذلك لا يُضمَّن (المرحلة 09).
  const staticSrc = demo?.kind === 'static' ? safeStaticDemoSrc(demo.src) : null;
  return <div ref={root} className={'demo-shell ' + (collapsed ? 'bar-collapsed' : '')} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
    <div className="demo-bar" role="toolbar" aria-label={t('portfolio.demoShell.demoToolbar')}>
      {!collapsed && <>
        <Link className="demo-bar-brand" href={'/work/concepts/' + slug + q}><Back size={15} /><span>DIGITAL EDGE</span></Link>
        <span className="demo-bar-name"><i style={{ background: project.identity.colors[2] || project.identity.colors[0] }} />{project.name[lang]}<small>{t('portfolio.demoShell.conceptDemoSampleData')}</small></span>
        <div className="demo-bar-actions">
          <a href={`/demos/${slug}?lang=${lang === 'ar' ? 'en' : 'ar'}`} hrefLang={lang === 'ar' ? 'en' : 'ar'} onClick={() => { document.cookie = languageCookie(lang === 'ar' ? 'en' : 'ar'); }} aria-label={t('portfolio.demoShell.switchLanguage')}><Languages size={15} /><span>{t('site.header.languageShort')}</span></a>
          <button onClick={reset}><RotateCcw size={15} /><span>{t('portfolio.demoShell.reset')}</span></button>
          <button onClick={fullscreen}>{full ? <Minimize2 size={15} /> : <Maximize2 size={15} />}<span>{full ? t('portfolio.demoShell.exitFullScreen') : t('portfolio.demoShell.fullScreen')}</span></button>
          <Link className="primary" href={`/project-builder?reference=${slug}&service=${project.service}${lang === 'en' ? '&lang=en' : ''}`}><Send size={15} /><span>{t('portfolio.demoShell.requestSimilar')}</span></Link>
        </div>
      </>}
      <button className="demo-bar-toggle" onClick={() => setCollapsed(c => !c)} aria-label={collapsed ? t('portfolio.demoShell.showToolbar') : t('portfolio.demoShell.hideToolbar')} aria-expanded={!collapsed}>{collapsed ? <ChevronDown size={15} /> : <ChevronUp size={15} />}</button>
    </div>
    <div className="demo-stage">
      {/* sandbox: تشغيل سكربت التجربة وتخزينها المحلي فقط؛ لا تنقل في الصفحة الأم ولا نوافذ ولا ميكروفون (التجربة لا تحتاجه). */}
      {staticSrc && <iframe key={run} ref={frame} src={staticSrc + (lang === 'en' ? '?lang=en' : '')} title={project.name[lang]} sandbox="allow-scripts allow-same-origin" allow="fullscreen" referrerPolicy="same-origin" />}
      {demo?.kind === 'static' && !staticSrc && <p className="demo-app-loading" role="status">{t('portfolio.demoShell.demoAvailableRightNow')}</p>}
      {demo?.kind === 'react' && App && <App key={run + lang} lang={lang} slug={slug} />}
    </div>
    {toast && <div className="demo-toast" role="status">{toast}</div>}
  </div>;
}
