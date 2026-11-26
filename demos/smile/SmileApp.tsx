'use client';
// SMILE CLINIC — fictional dental group demo. All doctors, patients and prices are sample data.
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { CalendarCheck, Check, Download, Menu, MessageCircle, Mic, Pause, Play, RotateCcw, Send, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import { ThreeStage } from '../../features/portfolio/three/ThreeStage';
import { demoId, downloadFile, listen, speak, useDemoState, type DemoLang, type DemoProps } from '../../features/portfolio/demoKit';
import { jawScene, procedureScene, toothList, type JawHandle, type ProcHandle, type Procedure, type ToothType } from './scenes';
import './smile.css';

type L = { ar: string; en: string };
const F = (ar: string, en: string): L => ({ ar, en });
type Service = { id: string; name: L; desc: L; price: number; minutes: number; specialty: string; procedure?: Procedure };
const SERVICES: Service[] = [
  { id: 'checkup', name: F('فحص وتنظيف', 'Check-up & cleaning'), desc: F('فحص شامل وتنظيف جير وتلميع.', 'Full exam, scaling and polish.'), price: 250, minutes: 45, specialty: 'general' },
  { id: 'filling', name: F('حشوات تجميلية', 'Tooth-coloured fillings'), desc: F('علاج التسوس بحشوات بلون السن.', 'Treat decay with tooth-coloured fillings.'), price: 400, minutes: 45, specialty: 'general', procedure: 'filling' },
  { id: 'whitening', name: F('تبييض الأسنان', 'Teeth whitening'), desc: F('جلسة تبييض بالضوء في العيادة.', 'In-clinic light-activated whitening.'), price: 1200, minutes: 60, specialty: 'cosmetic', procedure: 'whitening' },
  { id: 'braces', name: F('تقويم الأسنان', 'Orthodontics'), desc: F('تقويم معدني أو شفاف حسب الحالة.', 'Metal or clear aligners as suitable.'), price: 9000, minutes: 60, specialty: 'ortho', procedure: 'braces' },
  { id: 'implant', name: F('زراعة الأسنان', 'Dental implants'), desc: F('زرعة تيتانيوم ودعامة وتاج.', 'Titanium implant, abutment and crown.'), price: 6500, minutes: 90, specialty: 'surgery', procedure: 'implant' },
  { id: 'veneers', name: F('تصميم الابتسامة', 'Smile design'), desc: F('عدسات وقشور تجميلية بعد تخطيط رقمي.', 'Veneers after digital smile planning.'), price: 1800, minutes: 90, specialty: 'cosmetic' },
  { id: 'kids', name: F('أسنان الأطفال', 'Paediatric dentistry'), desc: F('رعاية لطيفة ووقائية للأطفال.', 'Gentle, preventive care for children.'), price: 200, minutes: 30, specialty: 'kids' },
];
const DOCTORS = [
  { id: 'd1', name: F('د. سارة (شخصية افتراضية)', 'Dr. Sara (fictional)'), role: F('تجميل الأسنان', 'Cosmetic dentistry'), specialty: 'cosmetic', years: 12, color: '#2FB3B0' },
  { id: 'd2', name: F('د. فهد (شخصية افتراضية)', 'Dr. Fahad (fictional)'), role: F('جراحة وزراعة', 'Oral surgery & implants'), specialty: 'surgery', years: 15, color: '#0D4C6B' },
  { id: 'd3', name: F('د. نورة (شخصية افتراضية)', 'Dr. Noura (fictional)'), role: F('تقويم الأسنان', 'Orthodontics'), specialty: 'ortho', years: 9, color: '#5BA4D6' },
  { id: 'd4', name: F('د. خالد (شخصية افتراضية)', 'Dr. Khalid (fictional)'), role: F('طب الأسنان العام', 'General dentistry'), specialty: 'general', years: 7, color: '#7FC8C4' },
  { id: 'd5', name: F('د. ريم (شخصية افتراضية)', 'Dr. Reem (fictional)'), role: F('أسنان الأطفال', 'Paediatric dentistry'), specialty: 'kids', years: 10, color: '#9FD8E8' },
];
const TYPE_LABEL: Record<ToothType, L> = { incisor: F('قاطع', 'Incisor'), canine: F('ناب', 'Canine'), premolar: F('ضاحك', 'Premolar'), molar: F('طاحن', 'Molar') };
const TYPE_FN: Record<ToothType, L> = { incisor: F('قطع الطعام ودعم النطق والمظهر.', 'Cuts food and supports speech and appearance.'), canine: F('تمزيق الطعام وتوجيه حركة الفك.', 'Tears food and guides jaw movement.'), premolar: F('تمزيق وطحن أولي للطعام.', 'Tears and begins grinding food.'), molar: F('طحن الطعام وتحمل قوى المضغ.', 'Grinds food and bears chewing forces.') };
const PROC_TEXT: Record<Procedure, [L, L[]]> = {
  implant: [F('زراعة الأسنان', 'Dental implant'), [F('تثبيت زرعة التيتانيوم في عظم الفك', 'Titanium implant placed in the jawbone'), F('فترة الالتئام والاندماج العظمي', 'Healing and osseointegration'), F('تركيب الدعامة', 'Abutment attached'), F('تثبيت التاج النهائي', 'Final crown fitted')]],
  braces: [F('تقويم الأسنان', 'Orthodontics'), [F('تثبيت الحاصرات على الأسنان', 'Brackets bonded to teeth'), F('تركيب السلك المرن', 'Flexible archwire placed'), F('تحريك تدريجي للأسنان', 'Gradual tooth movement'), F('اصطفاف نهائي', 'Final alignment')]],
  whitening: [F('تبييض الأسنان', 'Whitening'), [F('حماية اللثة', 'Gum protection'), F('وضع جل التبييض', 'Whitening gel applied'), F('تنشيط بالضوء', 'Light activation'), F('مقارنة الدرجة', 'Shade comparison')]],
  filling: [F('الحشوة التجميلية', 'Cosmetic filling'), [F('إزالة التسوس', 'Decay removed'), F('تهيئة التجويف', 'Cavity prepared'), F('وضع الحشوة طبقات', 'Composite layered'), F('تصليب بالضوء وتلميع', 'Light-cured and polished')]],
};
const SHADES = [['A1', '#F6F1E4'], ['A2', '#EFE5CF'], ['A3', '#E6D6B5'], ['B1', '#F8F5EC'], ['BL', '#FFFFFF']];

type Appt = { id: string; service: string; doctor: string; date: string; time: string; name: string; phone: string; status: 'confirmed' | 'cancelled' | 'done' };
type SmileCtx = { lang: DemoLang; t: (a: string, b: string) => string; l: (x: L) => string; go: (p: string) => void; route: string[]; query: URLSearchParams; slug: string; notify: (m: string) => void };
const subscribe = (fn: () => void) => { addEventListener('hashchange', fn); return () => removeEventListener('hashchange', fn); };
const sarS = (n: number, lang: DemoLang) => new Intl.NumberFormat(lang === 'ar' ? 'ar-SA' : 'en-US').format(n) + (lang === 'ar' ? ' ر.س' : ' SAR');
const pad = (n: number) => String(n).padStart(2, '0');
const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const NAV: [string, string, string][] = [['', 'الرئيسية', 'Home'], ['jaw', 'المجسم التفاعلي', '3D jaw'], ['procedures', 'الإجراءات', 'Procedures'], ['studio', 'استوديو الابتسامة', 'Smile studio'], ['services', 'الخدمات والأطباء', 'Services & doctors'], ['booking', 'احجز موعدًا', 'Book'], ['patient', 'ملفي', 'My file']];

export default function SmileApp({ lang, slug }: DemoProps) {
  const hash = useSyncExternalStore(subscribe, () => location.hash, () => '');
  const [path, qs] = hash.replace(/^#\/?/, '').split('?');
  const route = useMemo(() => (path || '').split('/').filter(Boolean), [path]);
  const query = useMemo(() => new URLSearchParams(qs || ''), [qs]);
  const [menu, setMenu] = useState(false); const [chat, setChat] = useState(false); const [toast, setToast] = useState('');
  const scroller = useRef<HTMLDivElement>(null);
  const t = useCallback((a: string, b: string) => lang === 'ar' ? a : b, [lang]);
  const notify = useCallback((m: string) => { setToast(m); setTimeout(() => setToast(''), 2600); }, []);
  const go = useCallback((p: string) => { location.hash = '#/' + p; setMenu(false); }, []);
  useEffect(() => { scroller.current?.scrollTo({ top: 0 }); }, [path]);
  const c: SmileCtx = { lang, t, l: x => x[lang], go, route, query, slug, notify };
  const page = route[0] || '';
  const view = page === '' ? <Home c={c} /> : page === 'jaw' ? <Jaw c={c} /> : page === 'procedures' ? <Procedures c={c} /> : page === 'studio' ? <Studio c={c} /> : page === 'services' ? <Services c={c} /> : page === 'booking' ? <Booking c={c} /> : page === 'patient' ? <Patient c={c} /> : <section className="sm-section"><h2>{t('الصفحة غير موجودة', 'Page not found')}</h2><button className="sm-btn" onClick={() => go('')}>{t('الرئيسية', 'Home')}</button></section>;
  return <div ref={scroller} className={'smile ' + lang} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
    <header className="sm-header">
      <button className="sm-logo" onClick={() => go('')}><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="#2FB3B0" /><path d="M10 18 Q20 32 30 18" stroke="#fff" strokeWidth="3.2" fill="none" strokeLinecap="round" /><circle cx="14" cy="13" r="2" fill="#fff" /><circle cx="26" cy="13" r="2" fill="#fff" /></svg><span><b>{t('ابتسامة', 'Smile')}</b><small>{t('مجمع طب الأسنان', 'DENTAL CLINIC')}</small></span></button>
      <nav className={menu ? 'open' : ''}>{NAV.map(([p, a, b]) => <button key={p} className={page === p ? 'active' : ''} onClick={() => go(p)}>{t(a, b)}</button>)}</nav>
      <button className="sm-cta" onClick={() => go('booking')}><CalendarCheck size={16} />{t('احجز', 'Book')}</button>
      <button className="sm-menu" onClick={() => setMenu(m => !m)} aria-label={t('القائمة', 'Menu')} aria-expanded={menu}>{menu ? <X size={20} /> : <Menu size={20} />}</button>
    </header>
    <main>{view}</main>
    <footer className="sm-footer"><b>{t('ابتسامة — مجمع طب الأسنان', 'Smile Dental Clinic')}</b><small>{t('مجمع افتراضي ضمن معرض أعمال Digital Edge. المعلومات الطبية توضيحية ولا تغني عن استشارة طبيب. الأطباء والمرضى شخصيات افتراضية.', 'A fictional clinic in the Digital Edge portfolio. Medical content is illustrative and not a substitute for professional advice. Doctors and patients are fictional.')}</small></footer>
    <button className="sm-lulu-launch" onClick={() => setChat(true)} aria-label={t('تحدث مع لؤلؤة', 'Talk to Lulu')}><MessageCircle size={18} /><span>{t('لؤلؤة', 'Lulu')}</span></button>
    {chat && <Lulu c={c} onClose={() => setChat(false)} />}
    {toast && <div className="sm-toast" role="status">{toast}</div>}
  </div>;
}

function Home({ c }: { c: SmileCtx }) {
  const { t, l, go, lang } = c; const [h] = useState<JawHandle>({});
  const build = useMemo(() => jawScene(h, () => undefined), [h]);
  return <>
    <section className="sm-hero">
      <div className="sm-hero-copy"><span className="sm-kicker">{t('رعاية أسنان بثقة', 'CONFIDENT DENTAL CARE')}</span><h1>{t('افهم علاجك قبل أن تبدأه.', 'Understand your treatment before it begins.')}</h1>
        <p>{t('نشرح كل إجراء بمجسمات ثلاثية الأبعاد تفاعلية، ونصمم ابتسامتك معك، ونتابع ملفك خطوة بخطوة.', 'We explain every procedure with interactive 3D models, design your smile with you and track your file step by step.')}</p>
        <div className="sm-actions"><button className="sm-btn" onClick={() => go('booking')}><CalendarCheck size={16} />{t('احجز موعدك', 'Book an appointment')}</button><button className="sm-btn ghost" onClick={() => go('jaw')}>{t('استكشف المجسم', 'Explore the 3D jaw')}</button></div></div>
      <div className="sm-hero-stage"><ThreeStage build={build} label={t('مجسم الفك والأسنان', '3D jaw and teeth')} /><small>{t('اسحب للتدوير', 'Drag to rotate')}</small></div>
    </section>
    <section className="sm-section"><div className="sm-grid3">{SERVICES.filter(s => s.procedure).map(s => <button key={s.id} className="sm-card" onClick={() => go('procedures?p=' + s.procedure)}><Sparkles size={20} /><h3>{l(s.name)}</h3><p>{l(s.desc)}</p><small>{t('من ', 'From ')}{sarS(s.price, lang)}</small></button>)}</div></section>
    <section className="sm-section sm-band"><div><h2>{t('صمّم ابتسامتك قبل الزيارة', 'Preview your smile before you visit')}</h2><p>{t('استوديو توضيحي لتجربة درجة اللون والطول والاصطفاف.', 'An illustrative studio to try shade, length and alignment.')}</p><button className="sm-btn light" onClick={() => go('studio')}>{t('افتح الاستوديو', 'Open the studio')}</button></div></section>
  </>;
}

function Jaw({ c }: { c: SmileCtx }) {
  const { t, l, go } = c; const [h] = useState<JawHandle>({});
  const [tooth, setTooth] = useState<number | null>(null); const [open, setOpen] = useState(0); const [jaw, setJaw] = useState<'both' | 'upper' | 'lower'>('both'); const [shade, setShade] = useState('A2'); const [type, setType] = useState<ToothType | null>(null);
  const build = useMemo(() => jawScene(h, setTooth), [h]);
  const info = tooth ? toothList().find(x => x.fdi === tooth) : null;
  return <section className="sm-section sm-page">
    <span className="sm-kicker">{t('مجسم تفاعلي', 'INTERACTIVE MODEL')}</span><h1>{t('الفك والأسنان', 'Jaw & teeth')}</h1>
    <div className="sm-split">
      <div className="sm-stage"><ThreeStage build={build} label={t('مجسم فك ثلاثي الأبعاد قابل للتحديد', 'Selectable 3D jaw')} />
        <div className="sm-stage-tools"><button onClick={() => { h.reset?.(); setOpen(0); setJaw('both'); setType(null); setShade('A2'); }} aria-label={t('إعادة الضبط', 'Reset')}><RotateCcw size={15} /></button></div>
        <small className="sm-hint">{t('اضغط أي سن لمعرفة رقمه ووظيفته', 'Tap any tooth to see its number and role')}</small></div>
      <aside className="sm-panel">
        <label>{t('فتح الفك', 'Open jaw')}<input type="range" min={0} max={1} step={.01} value={open} onChange={e => { setOpen(+e.target.value); h.setOpen?.(+e.target.value); }} /></label>
        <div className="sm-seg">{(['both', 'upper', 'lower'] as const).map(j => <button key={j} className={jaw === j ? 'on' : ''} onClick={() => { setJaw(j); h.show?.(j); }}>{({ both: t('الفكان', 'Both'), upper: t('العلوي', 'Upper'), lower: t('السفلي', 'Lower') })[j]}</button>)}</div>
        <h4>{t('تمييز نوع الأسنان', 'Highlight tooth type')}</h4>
        <div className="sm-seg">{(Object.keys(TYPE_LABEL) as ToothType[]).map(k => <button key={k} className={type === k ? 'on' : ''} onClick={() => { const v = type === k ? null : k; setType(v); h.highlightType?.(v); }}>{l(TYPE_LABEL[k])}</button>)}</div>
        <h4>{t('درجة لون الأسنان', 'Tooth shade')}</h4>
        <div className="sm-shades">{SHADES.map(([n, hex]) => <button key={n} className={shade === n ? 'on' : ''} style={{ background: hex }} onClick={() => { setShade(n); h.setShade?.(hex); }}>{n}</button>)}</div>
        <div className="sm-info" aria-live="polite">{info ? <><h3>{t('السن رقم ', 'Tooth ')}{info.fdi} <small>(FDI)</small></h3><p><b>{l(TYPE_LABEL[info.type])}</b> · {info.jaw === 'upper' ? t('الفك العلوي', 'Upper jaw') : t('الفك السفلي', 'Lower jaw')} · {info.side === 'right' ? t('يمين', 'Right') : t('يسار', 'Left')}</p><p>{l(TYPE_FN[info.type])}</p>
          <button className="sm-btn small" onClick={() => go('booking?note=' + info.fdi)}>{t('احجز فحصًا لهذا السن', 'Book a check for this tooth')}</button></> : <p>{t('لم يتم تحديد سن.', 'No tooth selected.')}</p>}</div>
      </aside>
    </div>
  </section>;
}

function Procedures({ c }: { c: SmileCtx }) {
  const { t, l, go, query } = c; const [h] = useState<ProcHandle>({});
  const initial = (['implant', 'braces', 'whitening', 'filling'] as Procedure[]).includes(query.get('p') as Procedure) ? query.get('p') as Procedure : 'implant';
  const [proc, setProc] = useState<Procedure>(initial); const [p, setP] = useState(0); const [playing, setPlaying] = useState(false);
  const build = useMemo(() => procedureScene(h), [h]);
  useEffect(() => { const id = requestAnimationFrame(() => h.setProcedure?.(proc)); return () => cancelAnimationFrame(id); }, [proc, h]);
  useEffect(() => { h.setProgress?.(p); }, [p, h]);
  useEffect(() => { if (!playing) return; let raf = 0; let last = performance.now(); const tick = (now: number) => { const dt = (now - last) / 1000; last = now; setP(v => { const n = v + dt / 6; if (n >= 1) { setPlaying(false); return 1; } return n; }); raf = requestAnimationFrame(tick); }; raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf); }, [playing]);
  const [title, steps] = PROC_TEXT[proc]; const stepIdx = Math.min(3, Math.floor(p * 4));
  const svc = SERVICES.find(s => s.procedure === proc)!;
  return <section className="sm-section sm-page">
    <span className="sm-kicker">{t('شرح ثلاثي الأبعاد', '3D EXPLAINER')}</span><h1>{t('الإجراءات الطبية', 'Procedures')}</h1>
    <div className="sm-seg wide">{(Object.keys(PROC_TEXT) as Procedure[]).map(k => <button key={k} className={proc === k ? 'on' : ''} onClick={() => { setProc(k); setP(0); setPlaying(false); }}>{l(PROC_TEXT[k][0])}</button>)}</div>
    <div className="sm-split">
      <div className="sm-stage"><ThreeStage build={build} label={t('حركة توضيحية للإجراء', 'Procedure animation')} /></div>
      <aside className="sm-panel"><h3>{l(title)}</h3>
        <div className="sm-player"><button className="sm-btn small" onClick={() => { if (p >= 1) setP(0); setPlaying(v => !v); }}>{playing ? <Pause size={15} /> : <Play size={15} />}{playing ? t('إيقاف', 'Pause') : t('تشغيل', 'Play')}</button><input type="range" min={0} max={1} step={.005} value={p} onChange={e => { setPlaying(false); setP(+e.target.value); }} aria-label={t('تقدم الإجراء', 'Procedure progress')} /></div>
        <ol className="sm-steps">{steps.map((s, i) => <li key={i} className={i === stepIdx ? 'on' : i < stepIdx ? 'done' : ''}><i>{i < stepIdx ? <Check size={12} /> : i + 1}</i>{l(s)}</li>)}</ol>
        <p className="sm-muted">{l(svc.desc)} · {svc.minutes} {t('دقيقة للجلسة', 'min per session')}</p>
        <button className="sm-btn" onClick={() => go('booking?service=' + svc.id)}>{t('احجز استشارة', 'Book a consultation')}</button>
        <p className="sm-note">{t('رسوم توضيحية مبسطة، والخطة العلاجية يحددها الطبيب بعد الفحص.', 'Simplified illustration; your dentist decides the treatment plan after examination.')}</p>
      </aside>
    </div>
  </section>;
}

type SmileDesign = { shade: string; length: number; width: number; gum: number; align: number };
const DEF_SMILE: SmileDesign = { shade: '#E6D6B5', length: 0, width: 0, gum: 0, align: 0 };
function SmileSvg({ d }: { d: SmileDesign }) {
  const teeth = [-3, -2, -1, 0, 1, 2]; const base = [34, 36, 40, 40, 36, 34];
  const mis = [3, -4, 2, -3, 4, -2];
  return <svg viewBox="0 0 300 160" className="sm-smile-svg" role="img" aria-label="smile">
    <path d="M10 60 Q150 -10 290 60 Q150 170 10 60 Z" fill="#B84A5A" />
    <path d={`M22 62 Q150 ${18 + d.gum * 10} 278 62 L278 ${52 + d.gum * 6} Q150 ${8 + d.gum * 10} 22 ${52 + d.gum * 6} Z`} fill="#E89AA3" />
    {teeth.map((k, i) => { const w = base[i] * (1 + d.width / 10); const h = (46 + d.length * 2.5) * (i === 0 || i === 5 ? .88 : 1); const x = 150 + k * 37 + 18 - w / 2; const y = 56 + Math.abs(k + .5) * 2 + d.gum * 3 + mis[i] * (1 - d.align); return <rect key={i} x={x} y={y} width={w - 2} height={h} rx="9" fill={d.shade} stroke="#d8cfc0" transform={`rotate(${mis[i] * (1 - d.align) * 1.5} ${x + w / 2} ${y})`} />; })}
    <path d="M10 60 Q150 170 290 60 Q150 130 10 60" fill="#8E2F3E" opacity=".9" />
  </svg>;
}
function Studio({ c }: { c: SmileCtx }) {
  const { t, slug, notify, go } = c;
  const [saved, setSaved] = useDemoState<SmileDesign | null>(slug, 'smile', null);
  const [d, setD] = useState<SmileDesign>(saved || DEF_SMILE); const [compare, setCompare] = useState(false);
  const set = (k: keyof SmileDesign, v: number | string) => setD(x => ({ ...x, [k]: v }));
  return <section className="sm-section sm-page">
    <span className="sm-kicker">{t('استوديو توضيحي', 'ILLUSTRATIVE STUDIO')}</span><h1>{t('استوديو تصميم الابتسامة', 'Smile design studio')}</h1>
    <div className="sm-split">
      <div className="sm-studio-view">{compare ? <div className="sm-ba"><div><small>{t('قبل', 'Before')}</small><SmileSvg d={DEF_SMILE} /></div><div><small>{t('بعد', 'After')}</small><SmileSvg d={d} /></div></div> : <SmileSvg d={d} />}</div>
      <aside className="sm-panel">
        <h4>{t('درجة اللون', 'Shade')}</h4><div className="sm-shades">{[['A3', '#E6D6B5'], ...SHADES].map(([n, hex]) => <button key={n} className={d.shade === hex ? 'on' : ''} style={{ background: hex }} onClick={() => set('shade', hex)}>{n}</button>)}</div>
        <label>{t('طول الأسنان', 'Tooth length')}<input type="range" min={-3} max={3} step={.1} value={d.length} onChange={e => set('length', +e.target.value)} /></label>
        <label>{t('عرض الأسنان', 'Tooth width')}<input type="range" min={-2} max={2} step={.1} value={d.width} onChange={e => set('width', +e.target.value)} /></label>
        <label>{t('خط اللثة', 'Gum line')}<input type="range" min={-1} max={1} step={.05} value={d.gum} onChange={e => set('gum', +e.target.value)} /></label>
        <label>{t('الاصطفاف', 'Alignment')}<input type="range" min={0} max={1} step={.01} value={d.align} onChange={e => set('align', +e.target.value)} /></label>
        <div className="sm-actions"><button className="sm-btn small ghost" aria-pressed={compare} onClick={() => setCompare(v => !v)}>{t('قبل / بعد', 'Before / after')}</button><button className="sm-btn small ghost" onClick={() => setD(DEF_SMILE)}><RotateCcw size={14} />{t('إعادة', 'Reset')}</button>
          <button className="sm-btn small" onClick={() => { setSaved(d); notify(t('حُفظ التصميم في ملفك التجريبي.', 'Saved to your demo file.')); }}>{t('حفظ في ملفي', 'Save to my file')}</button><button className="sm-btn small" onClick={() => go('booking?service=veneers')}>{t('احجز استشارة', 'Book consultation')}</button></div>
        <p className="sm-note">{t('محاكاة توضيحية مبسطة وليست تشخيصًا أو نتيجة مضمونة.', 'A simplified illustration — not a diagnosis or guaranteed result.')}</p>
      </aside>
    </div>
  </section>;
}

function Services({ c }: { c: SmileCtx }) {
  const { t, l, lang, go } = c; const [spec, setSpec] = useState('all'); const [q, setQ] = useState('');
  const specs: [string, string, string][] = [['all', 'الكل', 'All'], ['general', 'عام', 'General'], ['cosmetic', 'تجميل', 'Cosmetic'], ['ortho', 'تقويم', 'Ortho'], ['surgery', 'جراحة', 'Surgery'], ['kids', 'أطفال', 'Kids']];
  const list = SERVICES.filter(s => (spec === 'all' || s.specialty === spec) && (l(s.name) + l(s.desc)).toLowerCase().includes(q.toLowerCase()));
  return <section className="sm-section sm-page">
    <span className="sm-kicker">{t('الخدمات والأطباء', 'SERVICES & DOCTORS')}</span><h1>{t('رعاية متخصصة لكل ابتسامة', 'Specialist care for every smile')}</h1>
    <div className="sm-toolbar"><div className="sm-seg">{specs.map(([k, a, b]) => <button key={k} className={spec === k ? 'on' : ''} onClick={() => setSpec(k)}>{t(a, b)}</button>)}</div><input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder={t('ابحث عن خدمة', 'Search services')} aria-label={t('بحث', 'Search')} /></div>
    {list.length ? <div className="sm-grid3">{list.map(s => <article key={s.id} className="sm-card"><h3>{l(s.name)}</h3><p>{l(s.desc)}</p><small>{t('من ', 'From ')}{sarS(s.price, lang)} · {s.minutes} {t('د', 'min')}</small><div className="sm-actions"><button className="sm-btn small" onClick={() => go('booking?service=' + s.id)}>{t('احجز', 'Book')}</button>{s.procedure && <button className="sm-btn small ghost" onClick={() => go('procedures?p=' + s.procedure)}>{t('شاهد الشرح', 'See explainer')}</button>}</div></article>)}</div> : <p className="sm-empty">{t('لا توجد خدمات مطابقة.', 'No matching services.')}</p>}
    <h2 className="sm-h2">{t('الأطباء', 'Doctors')}</h2>
    <div className="sm-grid3">{DOCTORS.filter(d => spec === 'all' || d.specialty === spec).map(d => <article key={d.id} className="sm-doc"><svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="30" fill="#E3F2FB" /><circle cx="30" cy="24" r="10" fill="#C9DCE6" /><path d="M12 56 C14 40 46 40 48 56" fill={d.color} /></svg><div><h3>{l(d.name)}</h3><p>{l(d.role)} · {d.years} {t('سنوات خبرة (افتراضية)', 'yrs (fictional)')}</p><button className="sm-btn small ghost" onClick={() => go('booking?doctor=' + d.id)}>{t('احجز معه', 'Book with them')}</button></div></article>)}</div>
  </section>;
}

const SEED: Appt[] = [{ id: 'SMC-DEMO1', service: 'checkup', doctor: 'd4', date: '2026-09-14', time: '10:00', name: 'مريض تجريبي', phone: '0500000000', status: 'done' }];
function Booking({ c }: { c: SmileCtx }) {
  const { t, l, lang, query, slug, notify, go } = c;
  const [appts, setAppts] = useDemoState<Appt[]>(slug, 'appts', SEED);
  const pre = { service: SERVICES.some(s => s.id === query.get('service')) ? query.get('service')! : '', doctor: DOCTORS.some(d => d.id === query.get('doctor')) ? query.get('doctor')! : '' };
  const [f, setF] = useState({ service: pre.service, doctor: pre.doctor, date: '', time: '', name: '', phone: '', note: query.get('note') ? t('فحص السن رقم ', 'Check tooth ') + query.get('note') : '' });
  const [err, setErr] = useState(''); const [loading, setLoading] = useState(false); const [done, setDone] = useState<Appt | null>(null);
  const svc = SERVICES.find(s => s.id === f.service); const docs = DOCTORS.filter(d => !svc || d.specialty === svc.specialty || svc.specialty === 'general');
  const days = Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i + 1); return d; }).filter(d => d.getDay() !== 5);
  const taken = new Set(appts.filter(a => a.status === 'confirmed' && a.doctor === f.doctor).map(a => a.date + a.time));
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.service || !f.doctor || !f.date || !f.time) return setErr(t('أكمل اختيار الخدمة والطبيب والموعد.', 'Choose a service, doctor and time.'));
    if (f.name.trim().length < 2 || !/^[0-9+\s]{8,15}$/.test(f.phone)) return setErr(t('أدخل اسمًا ورقم جوال تجريبيًا صحيحًا.', 'Enter a name and a valid sample phone number.'));
    setErr(''); setLoading(true);
    setTimeout(() => { const a: Appt = { id: demoId('SMC'), service: f.service, doctor: f.doctor, date: f.date, time: f.time, name: f.name, phone: f.phone, status: 'confirmed' }; setAppts(x => [a, ...x]); setDone(a); setLoading(false); }, 700);
  };
  if (done) { const s = SERVICES.find(x => x.id === done.service)!; const d = DOCTORS.find(x => x.id === done.doctor)!;
    return <section className="sm-section sm-page"><div className="sm-confirm"><Check size={34} /><h2>{t('تم تأكيد موعدك التجريبي', 'Your demo appointment is confirmed')}</h2><p><b>{done.id}</b></p><p>{l(s.name)} · {l(d.name)}</p><p>{done.date} · {done.time}</p>
      <div className="sm-actions"><button className="sm-btn small" onClick={() => go('patient')}>{t('عرض في ملفي', 'View in my file')}</button><button className="sm-btn small ghost" onClick={() => downloadFile(done.id + '.ics', ['BEGIN:VCALENDAR', 'VERSION:2.0', 'BEGIN:VEVENT', 'UID:' + done.id + '@smile.demo', `DTSTART:${done.date.replace(/-/g, '')}T${done.time.replace(':', '')}00`, `SUMMARY:${s.name.en} (demo)`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n'), 'text/calendar')}><Download size={14} />ICS</button><button className="sm-btn small ghost" onClick={() => { setDone(null); setF({ ...f, date: '', time: '' }); }}>{t('حجز آخر', 'Book another')}</button></div>
      <p className="sm-note">{t('لم تُرسل أي رسالة أو بيانات؛ الحجز محفوظ في متصفحك فقط.', 'Nothing was sent; the booking is stored in your browser only.')}</p></div></section>; }
  return <section className="sm-section sm-page">
    <span className="sm-kicker">{t('حجز المواعيد', 'APPOINTMENTS')}</span><h1>{t('احجز موعدك', 'Book your visit')}</h1>
    <form className="sm-form" onSubmit={submit} noValidate>
      <label>{t('الخدمة', 'Service')}<select value={f.service} onChange={e => setF({ ...f, service: e.target.value, doctor: '', time: '' })}><option value="">{t('اختر', 'Choose')}</option>{SERVICES.map(s => <option key={s.id} value={s.id}>{l(s.name)} — {sarS(s.price, lang)}</option>)}</select></label>
      <label>{t('الطبيب', 'Doctor')}<select value={f.doctor} onChange={e => setF({ ...f, doctor: e.target.value, time: '' })}><option value="">{t('اختر', 'Choose')}</option>{docs.map(d => <option key={d.id} value={d.id}>{l(d.name)} — {l(d.role)}</option>)}</select></label>
      <div className="full"><span className="sm-label">{t('اليوم', 'Day')}</span><div className="sm-days">{days.map(d => <button type="button" key={ymd(d)} className={f.date === ymd(d) ? 'on' : ''} onClick={() => setF({ ...f, date: ymd(d), time: '' })}><small>{d.toLocaleDateString(lang === 'ar' ? 'ar-SA-u-ca-gregory' : 'en-US', { weekday: 'short' })}</small><b>{d.getDate()}</b></button>)}</div></div>
      <div className="full"><span className="sm-label">{t('الوقت', 'Time')}</span><div className="sm-days">{f.date && f.doctor ? ['09:00', '10:00', '11:30', '13:00', '16:00', '17:30', '19:00'].map(s => <button type="button" key={s} disabled={taken.has(f.date + s)} className={f.time === s ? 'on' : ''} onClick={() => setF({ ...f, time: s })}>{s}</button>) : <small className="sm-muted">{t('اختر الطبيب واليوم أولًا.', 'Choose a doctor and day first.')}</small>}</div></div>
      <label>{t('الاسم', 'Name')}<input value={f.name} onChange={e => setF({ ...f, name: e.target.value })} autoComplete="off" /></label>
      <label>{t('الجوال (تجريبي)', 'Mobile (sample)')}<input value={f.phone} onChange={e => setF({ ...f, phone: e.target.value })} inputMode="tel" autoComplete="off" /></label>
      <label className="full">{t('ملاحظة', 'Note')}<textarea value={f.note} onChange={e => setF({ ...f, note: e.target.value })} maxLength={300} /></label>
      {err && <p className="sm-error full" role="alert">{err}</p>}
      <button className="sm-btn full" disabled={loading}>{loading ? <span className="spinner small" /> : <CalendarCheck size={16} />}{loading ? t('جارٍ التأكيد…', 'Confirming…') : t('تأكيد الحجز', 'Confirm booking')}</button>
    </form>
    <p className="sm-note">{t('لا تُدخل بيانات حقيقية. ', 'Don’t enter real data. ')}<button className="sm-link" onClick={() => { notify(t('تمت إعادة النموذج.', 'Form reset.')); setF({ service: '', doctor: '', date: '', time: '', name: '', phone: '', note: '' }); }}>{t('إعادة النموذج', 'Reset form')}</button></p>
  </section>;
}

function Patient({ c }: { c: SmileCtx }) {
  const { t, l, slug, go, notify } = c;
  const [appts, setAppts] = useDemoState<Appt[]>(slug, 'appts', SEED);
  const [smile] = useDemoState<SmileDesign | null>(slug, 'smile', null);
  const [allergies, setAllergies] = useDemoState<string>(slug, 'allergies', '');
  const [draft, setDraft] = useState(allergies);
  const chart: Record<number, 'healthy' | 'filled' | 'treat' | 'missing'> = { 16: 'filled', 26: 'treat', 36: 'filled', 46: 'missing', 11: 'healthy' };
  const plan = [[F('تنظيف دوري', 'Routine cleaning'), true], [F('حشوة للسن 26', 'Filling for tooth 26'), false], [F('استشارة زراعة للسن 46', 'Implant consult for tooth 46'), false]] as const;
  const upcoming = appts.filter(a => a.status === 'confirmed'); const past = appts.filter(a => a.status !== 'confirmed');
  return <section className="sm-section sm-page">
    <span className="sm-kicker">{t('ملف مريض تجريبي', 'DEMO PATIENT FILE')}</span><h1>{t('ملفي', 'My file')}</h1>
    <p className="sm-note">{t('مريض افتراضي ببيانات تجريبية محفوظة في متصفحك فقط.', 'A fictional patient with sample data stored only in your browser.')}</p>
    <div className="sm-file">
      <div className="sm-panel"><h3>{t('المواعيد القادمة', 'Upcoming')}</h3>{upcoming.length ? upcoming.map(a => <div key={a.id} className="sm-appt"><div><b>{l(SERVICES.find(s => s.id === a.service)!.name)}</b><small>{a.date} · {a.time} · {l(DOCTORS.find(d => d.id === a.doctor)!.name)}</small></div><button className="sm-btn small ghost" onClick={() => { setAppts(x => x.map(y => y.id === a.id ? { ...y, status: 'cancelled' } : y)); notify(t('أُلغي الموعد.', 'Appointment cancelled.')); }}>{t('إلغاء', 'Cancel')}</button></div>) : <p className="sm-empty">{t('لا توجد مواعيد قادمة.', 'No upcoming appointments.')} <button className="sm-link" onClick={() => go('booking')}>{t('احجز الآن', 'Book now')}</button></p>}
        <h3>{t('السجل', 'History')}</h3>{past.map(a => <div key={a.id} className={'sm-appt ' + a.status}><div><b>{l(SERVICES.find(s => s.id === a.service)!.name)}</b><small>{a.date} · {a.status === 'done' ? t('مكتمل', 'Completed') : t('ملغى', 'Cancelled')}</small></div></div>)}</div>
      <div className="sm-panel"><h3>{t('مخطط الأسنان', 'Dental chart')}</h3>
        <div className="sm-chart">{[[18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28], [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38]].map((row, i) => <div key={i}>{row.map(n => <span key={n} className={chart[n] || 'healthy'} title={String(n)}>{n}</span>)}</div>)}</div>
        <div className="sm-legend"><span className="healthy">{t('سليم', 'Healthy')}</span><span className="filled">{t('محشو', 'Filled')}</span><span className="treat">{t('يحتاج علاج', 'Needs treatment')}</span><span className="missing">{t('مفقود', 'Missing')}</span></div>
        <h3>{t('الخطة العلاجية', 'Treatment plan')}</h3><ul className="sm-plan">{plan.map(([x, ok]) => <li key={x.en} className={ok ? 'ok' : ''}>{ok ? <Check size={14} /> : <i />}{l(x)}</li>)}</ul></div>
      <div className="sm-panel"><h3>{t('الحساسية والملاحظات', 'Allergies & notes')}</h3><textarea value={draft} onChange={e => setDraft(e.target.value)} placeholder={t('مثال: حساسية من البنسلين (تجريبي)', 'e.g. penicillin allergy (sample)')} maxLength={300} /><button className="sm-btn small" onClick={() => { setAllergies(draft); notify(t('حُفظت الملاحظات.', 'Notes saved.')); }}>{t('حفظ', 'Save')}</button>
        <h3>{t('تصميم الابتسامة المحفوظ', 'Saved smile design')}</h3>{smile ? <SmileSvg d={smile} /> : <p className="sm-empty">{t('لا يوجد تصميم محفوظ.', 'No saved design.')} <button className="sm-link" onClick={() => go('studio')}>{t('افتح الاستوديو', 'Open studio')}</button></p>}</div>
    </div>
  </section>;
}

function Lulu({ c, onClose }: { c: SmileCtx; onClose: () => void }) {
  const { t, l, lang, go } = c;
  const [muted, setMuted] = useState(true); const [busy, setBusy] = useState(false); const [input, setInput] = useState(''); const [listening, setListening] = useState(false);
  type M = { me?: boolean; text: string; link?: [string, string] };
  const [msgs, setMsgs] = useState<M[]>(() => [{ text: lang === 'ar' ? 'أهلًا! أنا لؤلؤة، مساعدتك الافتراضية في ابتسامة. أسأليني عن الخدمات أو الأسعار أو الإجراءات أو الحجز.' : 'Hi! I’m Lulu, Smile’s virtual assistant. Ask me about services, prices, procedures or booking.' }]);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { box.current?.scrollTo({ top: box.current.scrollHeight }); }, [msgs]);
  const answer = (q: string): M => {
    const n = q.toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه');
    const s = SERVICES.find(x => n.includes(x.name.ar.replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').split(' ')[0]) || n.includes(x.id) || n.includes(x.name.en.toLowerCase().split(' ')[0]));
    if (/الم|وجع|نزيف|طوارئ|pain|bleed|emergenc|swell|تورم/.test(n)) return { text: t('أنا مساعدة افتراضية ولا أقدم تشخيصًا. إن كان لديك ألم شديد أو نزيف أو تورم فراجع أقرب طوارئ أو طبيب أسنان فورًا.', 'I’m a virtual assistant and can’t diagnose. For severe pain, bleeding or swelling, seek emergency or dental care immediately.') };
    if (s && /سعر|كم|تكلف|price|cost/.test(n)) return { text: t(`${s.name.ar} يبدأ من ${sarS(s.price, 'ar')} (سعر تجريبي)، ومدة الجلسة نحو ${s.minutes} دقيقة.`, `${s.name.en} starts from ${sarS(s.price, 'en')} (sample price), about ${s.minutes} minutes per session.`), link: ['booking?service=' + s.id, t('احجز', 'Book')] };
    if (s?.procedure) return { text: l(s.desc) + ' ' + t('شاهدي الشرح ثلاثي الأبعاد للخطوات.', 'Watch the 3D explainer of the steps.'), link: ['procedures?p=' + s.procedure, t('افتح الشرح', 'Open explainer')] };
    if (s) return { text: l(s.desc), link: ['booking?service=' + s.id, t('احجز', 'Book')] };
    if (/حجز|موعد|book|appoint/.test(n)) return { text: t('يمكنك الحجز في أقل من دقيقة باختيار الخدمة والطبيب والوقت.', 'You can book in under a minute by choosing service, doctor and time.'), link: ['booking', t('احجز الآن', 'Book now')] };
    if (/دوام|ساعات|متى|hours|open/.test(n)) return { text: t('ساعات العمل التجريبية: السبت–الخميس 9:00–21:00، والجمعة مغلق.', 'Sample hours: Sat–Thu 9:00–21:00, closed Friday.') };
    if (/طبيب|دكتور|doctor/.test(n)) return { text: DOCTORS.map(d => `${l(d.name)} — ${l(d.role)}`).join('\n'), link: ['services', t('الأطباء', 'Doctors')] };
    if (/ابتسام|تصميم|smile|design/.test(n)) return { text: t('جرّبي استوديو الابتسامة لتغيير اللون والطول والاصطفاف بشكل توضيحي.', 'Try the smile studio to preview shade, length and alignment.'), link: ['studio', t('افتح الاستوديو', 'Open studio')] };
    if (/ملف|مواعيدي|file|record/.test(n)) return { text: t('ملفك التجريبي يحتوي على المواعيد ومخطط الأسنان والخطة العلاجية.', 'Your demo file shows appointments, dental chart and treatment plan.'), link: ['patient', t('ملفي', 'My file')] };
    if (/سن|ضرس|tooth|teeth|فك|jaw/.test(n)) return { text: t('في المجسم التفاعلي يمكنك الضغط على أي سن لمعرفة رقمه ووظيفته.', 'In the 3D model you can tap any tooth to learn its number and role.'), link: ['jaw', t('المجسم', '3D jaw')] };
    if (/خدم|services|تقدم/.test(n)) return { text: SERVICES.map(x => l(x.name)).join('، '), link: ['services', t('الخدمات', 'Services')] };
    return { text: t('أستطيع المساعدة في الخدمات والأسعار التجريبية والإجراءات والحجز وساعات العمل. هل تودين التحويل لموظف الاستقبال؟ (تحويل تجريبي لا يُرسل أي رسالة)', 'I can help with services, sample prices, procedures, booking and hours. Would you like a receptionist handoff? (A demo handoff — no message is sent.)') };
  };
  const send = (q: string) => { if (!q.trim() || busy) return; setMsgs(m => [...m, { me: true, text: q }]); setInput(''); setBusy(true); setTimeout(() => { const a = answer(q); setMsgs(m => [...m, a]); setBusy(false); if (!muted) speak(a.text, lang); }, 550); };
  return <div className="sm-lulu" role="dialog" aria-label={t('المساعدة لؤلؤة', 'Lulu assistant')}>
    <div className="sm-lulu-head"><div className={'sm-lulu-avatar' + (busy ? ' think' : listening ? ' listen' : '')} aria-hidden="true"><i /><i /></div><div><b>{t('لؤلؤة', 'Lulu')}</b><small>{busy ? t('تفكر…', 'Thinking…') : listening ? t('تستمع…', 'Listening…') : t('مساعدة افتراضية', 'Virtual assistant')}</small></div>
      <button onClick={() => { setMuted(m => !m); speechSynthesis?.cancel(); }} aria-pressed={!muted} aria-label={muted ? t('تشغيل الصوت', 'Unmute') : t('كتم', 'Mute')}>{muted ? <VolumeX size={16} /> : <Volume2 size={16} />}</button><button onClick={onClose} aria-label={t('إغلاق', 'Close')}><X size={18} /></button></div>
    <div className="sm-lulu-msgs" ref={box} aria-live="polite">{msgs.map((m, i) => <div key={i} className={'sm-msg' + (m.me ? ' me' : '')}><p>{m.text}</p>{m.link && <button onClick={() => { go(m.link![0]); onClose(); }}>{m.link[1]}</button>}</div>)}{busy && <div className="sm-msg"><p>…</p></div>}</div>
    <div className="sm-lulu-quick">{[t('كم سعر التبييض؟', 'Whitening price?'), t('أريد حجز موعد', 'Book an appointment'), t('شرح الزراعة', 'Explain implants'), t('ساعات العمل', 'Opening hours')].map(q => <button key={q} onClick={() => send(q)}>{q}</button>)}</div>
    <form onSubmit={e => { e.preventDefault(); send(input); }}><input value={input} onChange={e => setInput(e.target.value)} placeholder={t('اكتبي سؤالك…', 'Type your question…')} aria-label={t('سؤالك', 'Your question')} maxLength={240} />
      <button type="button" onClick={() => { setListening(true); if (!listen(lang, txt => send(txt), () => setListening(false))) { setListening(false); setMsgs(m => [...m, { text: t('الصوت غير مدعوم في هذا المتصفح.', 'Voice isn’t supported in this browser.') }]); } }} aria-label={t('سؤال صوتي', 'Voice question')}><Mic size={16} /></button><button aria-label={t('إرسال', 'Send')}><Send size={16} /></button></form>
  </div>;
}
