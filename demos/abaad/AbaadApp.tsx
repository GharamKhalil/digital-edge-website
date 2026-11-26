'use client';
// ABAAD REAL ESTATE — immersive architecture demo (fictional company, sample data only).
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { Heart, Menu, MessageCircle, Scale, X } from 'lucide-react';
import { useDemoState, type DemoProps } from '../../features/portfolio/demoKit';
import { Ctx, type AbaadCtx, type Booking, type UnitFilter } from './ctx';
import type { L } from './data';
import type { Design } from './scenes';
import { AboutPage, HomePage, MasterplanPage, ProjectPage, ProjectsPage, TourPage, UnitPage, UnitsPage } from './views';
import { BookingPage, ComparePage, FinancePage, StudioPage } from './tools';
import { DarPanel, ContactPage } from './dar';
import './abaad.css';

const subscribe = (fn: () => void) => { addEventListener('hashchange', fn); return () => removeEventListener('hashchange', fn); };
const getHash = () => location.hash;

const NAV: [string, string, string][] = [
  ['', 'الرئيسية', 'Home'], ['about', 'عن الشركة', 'About'], ['projects', 'المشاريع', 'Projects'], ['masterplan', 'المخطط العام', 'Masterplan'],
  ['units', 'الوحدات', 'Units'], ['tour', 'الجولة الافتراضية', 'Virtual tour'], ['studio', 'صمّم منزلك', 'Design studio'],
  ['compare', 'المقارنة', 'Compare'], ['finance', 'التمويل', 'Finance'], ['booking', 'حجز معاينة', 'Book a viewing'], ['contact', 'دار', 'DAR'],
];

export default function AbaadApp({ lang, slug }: DemoProps) {
  const hash = useSyncExternalStore(subscribe, getHash, () => '');
  const [path, qs] = hash.replace(/^#\/?/, '').split('?');
  const route = useMemo(() => (path || '').split('/').filter(Boolean), [path]);
  const query = useMemo(() => new URLSearchParams(qs || ''), [qs]);
  const scroller = useRef<HTMLDivElement>(null);
  const [fav, setFav] = useDemoState<string[]>(slug, 'fav', []);
  const [compare, setCompareState] = useDemoState<string[]>(slug, 'compare', []);
  const [bookings, setBookingsState] = useDemoState<Booking[]>(slug, 'bookings', []);
  const [design, setDesign] = useDemoState<Design | null>(slug, 'design', null);
  const [unitPreset, setUnitPreset] = useState<Partial<UnitFilter> | null>(null);
  const [menu, setMenu] = useState(false);
  const [dar, setDar] = useState(false);
  const [toast, setToast] = useState('');
  const t = useCallback((a: string, b: string) => lang === 'ar' ? a : b, [lang]);
  const notify = useCallback((m: string) => { setToast(m); setTimeout(() => setToast(''), 2600); }, []);
  const go = useCallback((p: string) => { location.hash = '#/' + p.replace(/^\//, ''); setMenu(false); }, []);
  useEffect(() => { scroller.current?.scrollTo({ top: 0 }); }, [path]);
  const ctx: AbaadCtx = {
    lang, t, l: (x: L) => x[lang], slug, route, query, go,
    fav, toggleFav: id => { setFav(f => f.includes(id) ? f.filter(x => x !== id) : [...f, id]); notify(fav.includes(id) ? t('أُزيل من المفضلة', 'Removed from favourites') : t('أُضيف إلى المفضلة', 'Saved to favourites')); },
    compare, setCompare: ids => setCompareState(ids.slice(0, 3)),
    toggleCompare: id => {
      if (compare.includes(id)) { setCompareState(c => c.filter(x => x !== id)); notify(t('أُزيل من المقارنة', 'Removed from comparison')); return; }
      if (compare.length >= 3) { notify(t('يمكن مقارنة ثلاث وحدات كحد أقصى.', 'You can compare up to three units.')); return; }
      setCompareState(c => [...c, id]); notify(t('أُضيف إلى المقارنة', 'Added to comparison'));
    },
    bookings, setBookings: fn => setBookingsState(fn),
    design, setDesign, unitPreset, setUnitPreset, scroller, notify, openDar: () => setDar(true),
  };
  const page = route[0] || '';
  let view: React.ReactNode;
  switch (page) {
    case '': view = <HomePage />; break;
    case 'about': view = <AboutPage />; break;
    case 'projects': view = <ProjectsPage />; break;
    case 'project': view = <ProjectPage id={route[1]} />; break;
    case 'masterplan': view = <MasterplanPage id={route[1]} />; break;
    case 'units': view = <UnitsPage />; break;
    case 'unit': view = <UnitPage id={route[1]} />; break;
    case 'tour': view = <TourPage />; break;
    case 'studio': view = <StudioPage />; break;
    case 'compare': view = <ComparePage />; break;
    case 'finance': view = <FinancePage />; break;
    case 'booking': view = <BookingPage />; break;
    case 'contact': view = <ContactPage />; break;
    default: view = <div className="ab-section ab-empty"><h2>{t('الصفحة غير موجودة', 'Page not found')}</h2><button className="ab-btn" onClick={() => go('')}>{t('العودة للرئيسية', 'Back home')}</button></div>;
  }
  return <Ctx.Provider value={ctx}>
    <div ref={scroller} className={'abaad ' + lang + (page === '' ? ' on-home' : '')} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <header className="ab-header">
        <button className="ab-logo" onClick={() => go('')} aria-label="ABAAD">
          <svg viewBox="0 0 40 40" aria-hidden="true"><path d="M4 34 L20 6 L36 34 Z" fill="none" stroke="currentColor" strokeWidth="2.2" /><path d="M12 34 V22 H28 V34" fill="none" stroke="currentColor" strokeWidth="2.2" /><path d="M20 6 V22" stroke="currentColor" strokeWidth="1.4" /></svg>
          <span><b>{t('أبعاد', 'ABAAD')}</b><small>{t('العقارية', 'REAL ESTATE')}</small></span>
        </button>
        <nav className={menu ? 'open' : ''} aria-label={t('القائمة الرئيسية', 'Main menu')}>
          {NAV.map(([p, ar, en]) => <button key={p} className={page === p || (p === 'projects' && page === 'project') || (p === 'units' && page === 'unit') ? 'active' : ''} onClick={() => go(p)}>{t(ar, en)}</button>)}
        </nav>
        <div className="ab-header-tools">
          <button onClick={() => go('units?fav=1')} aria-label={t('المفضلة', 'Favourites')}><Heart size={17} />{fav.length > 0 && <i>{fav.length}</i>}</button>
          <button onClick={() => go('compare')} aria-label={t('المقارنة', 'Compare')}><Scale size={17} />{compare.length > 0 && <i>{compare.length}</i>}</button>
          <button className="ab-menu-btn" onClick={() => setMenu(m => !m)} aria-label={t('القائمة', 'Menu')} aria-expanded={menu}>{menu ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
      </header>
      <main className="ab-main">{view}</main>
      <footer className="ab-footer">
        <div><b>{t('أبعاد العقارية', 'ABAAD REAL ESTATE')}</b><p>{t('لا تتخيل منزلك القادم، عِش التجربة.', 'Don’t imagine your next home — live it.')}</p></div>
        <div className="ab-footer-links">{NAV.slice(1).map(([p, ar, en]) => <button key={p} onClick={() => go(p)}>{t(ar, en)}</button>)}</div>
        <small>{t('شركة افتراضية ضمن معرض أعمال Digital Edge. جميع المشاريع والأسعار والفريق بيانات تجريبية، ولا تمثل عروضًا حقيقية.', 'A fictional company in the Digital Edge portfolio. All projects, prices and team roles are sample data, not real offers.')}</small>
      </footer>
      {page !== 'contact' && <button className="ab-dar-launch" onClick={() => setDar(true)} aria-label={t('تحدث مع دار', 'Talk to DAR')}><MessageCircle size={18} /><span>{t('اسأل دار', 'Ask DAR')}</span></button>}
      {dar && page !== 'contact' && <div className="ab-dar-drawer" role="dialog" aria-label={t('المساعد دار', 'DAR assistant')}><DarPanel onClose={() => setDar(false)} /></div>}
      {toast && <div className="ab-toast" role="status">{toast}</div>}
    </div>
  </Ctx.Provider>;
}
