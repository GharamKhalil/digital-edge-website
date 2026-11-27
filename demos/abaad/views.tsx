'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Box, Calculator, CalendarCheck, Eye, Grid3x3, Heart, Layers, List, Map as MapIcon, Maximize2, Minus, Plus, RotateCcw, Scale, Sun, Sunset, Moon, Sunrise, Footprints } from 'lucide-react';
import { ThreeStage } from '../../features/portfolio/three/ThreeStage';
import { num, sar } from '../../features/portfolio/demoKit';
import { useAbaad, defaultUnitFilter, type UnitFilter } from './ctx';
import { kindLabel, projectById, projects, statusColor, statusLabel, tourRooms, unitById, units, villaRooms, type EstateProject, type Unit } from './data';
import { aboutScene, heroScene, masterplanScene, projectModelScene, tourScene, villaScene, type AboutHandle, type HeroHandle, type HotspotHandle, type MasterHandle, type Time, type TourHandle, type VillaHandle } from './scenes';

const TIME_ICONS: Record<Time, typeof Sun> = { morning: Sunrise, noon: Sun, sunset: Sunset, night: Moon };
const TIME_LABEL: Record<Time, [string, string]> = { morning: ['الصباح', 'Morning'], noon: ['الظهر', 'Noon'], sunset: ['الغروب', 'Sunset'], night: ['الليل', 'Night'] };

export function TimeSwitch({ value, onChange, times = ['morning', 'noon', 'sunset', 'night'] }: { value: Time; onChange: (t: Time) => void; times?: Time[] }) {
  const { t } = useAbaad();
  return <div className="ab-seg" role="group" aria-label={t('وقت اليوم', 'Time of day')}>
    {times.map(x => { const I = TIME_ICONS[x]; return <button key={x} aria-pressed={value === x} className={value === x ? 'on' : ''} onClick={() => onChange(x)}><I size={15} />{t(...TIME_LABEL[x])}</button>; })}
  </div>;
}

/** Programmed architectural poster for a project (SVG skyline in the project palette). */
export function ProjectArt({ p, hover = false }: { p: EstateProject; hover?: boolean }) {
  const [a, b, c] = p.palette;
  return <svg className={'ab-art' + (hover ? ' hov' : '')} viewBox="0 0 400 260" role="img" aria-label={p.name.en}>
    <defs><linearGradient id={'sky-' + p.id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={p.id === 'ufuq' ? '#B9D3E0' : '#EBD3B5'} /><stop offset="1" stopColor="#F5F1E8" /></linearGradient></defs>
    <rect width="400" height="260" fill={`url(#sky-${p.id})`} />
    <circle className="ab-art-sun" cx="300" cy="70" r="26" fill={p.id === 'ufuq' ? '#fff6da' : '#F3B67A'} opacity=".8" />
    <g className="ab-art-far" fill={b} opacity=".35">{[0, 1, 2, 3, 4, 5].map(i => <rect key={i} x={i * 70 - 10} y={150 - (i % 3) * 18} width="60" height="120" />)}</g>
    <g className="ab-art-near">
      {p.id === 'ufuq' ? <><rect x="150" y="40" width="100" height="200" fill={a} />{Array.from({ length: 11 }, (_, i) => <rect key={i} x="158" y={50 + i * 17} width="84" height="10" fill={c} opacity=".55" />)}<rect x="110" y="190" width="180" height="50" fill={b} /></>
        : p.id === 'oasis' ? <>{[40, 160, 280].map((x, i) => <g key={x}><rect x={x} y={150 - i * 6} width="90" height="60" fill={a} /><rect x={x + 18} y={120 - i * 6} width="58" height="32" fill={a} /><rect x={x + 30} y={175 - i * 6} width="22" height="35" fill={c} /><rect x={x - 2} y={148 - i * 6} width="94" height="5" fill={b} /></g>)}</>
          : <>{[30, 130, 230, 320].map((x, i) => <g key={x}><rect x={x} y={140 + (i % 2) * 15} width="80" height="70" fill={a} /><rect x={x} y={134 + (i % 2) * 15} width="80" height="8" fill={c} /><rect x={x + 70} y={140 + (i % 2) * 15} width="6" height="70" fill={b} /></g>)}</>}
    </g>
    <rect y="210" width="400" height="50" fill={c} opacity=".85" />
    {[20, 90, 340, 370].map((x, i) => <g key={x} fill={c}><rect x={x} y="175" width="4" height="40" /><circle cx={x + 2} cy="170" r={12 + (i % 2) * 4} fill="#5F7A4A" /></g>)}
  </svg>;
}

function Stat({ k, v }: { k: string; v: string }) { return <div className="ab-stat"><small>{k}</small><b>{v}</b></div>; }

export function UnitCard({ u }: { u: Unit }) {
  const { t, l, lang, go, fav, toggleFav, compare, toggleCompare } = useAbaad();
  const p = projectById(u.project)!;
  return <article className="ab-unit-card">
    <button className="ab-unit-visual" onClick={() => go('unit/' + u.id)} aria-label={l(u.name)}><ProjectArt p={p} /><span className="ab-dot" style={{ background: statusColor[u.status] }}>{l(statusLabel[u.status])}</span></button>
    <div className="ab-unit-body">
      <small>{l(p.name)} · {l(kindLabel[u.kind])}</small>
      <h3><button onClick={() => go('unit/' + u.id)}>{l(u.name)}</button></h3>
      <div className="ab-unit-specs"><span>{num(u.area, lang)} {t('م²', 'm²')}</span><span>{u.beds} {t('غرف', 'beds')}</span><span>{u.baths} {t('دورات', 'baths')}</span>{u.pool && <span>{t('مسبح', 'Pool')}</span>}{u.garden && <span>{t('حديقة', 'Garden')}</span>}</div>
      <div className="ab-unit-foot"><b>{sar(u.price, lang)}</b>
        <div><button className={'ab-icon' + (fav.includes(u.id) ? ' on' : '')} onClick={() => toggleFav(u.id)} aria-pressed={fav.includes(u.id)} aria-label={t('المفضلة', 'Favourite')}><Heart size={16} /></button>
          <button className={'ab-icon' + (compare.includes(u.id) ? ' on' : '')} onClick={() => toggleCompare(u.id)} aria-pressed={compare.includes(u.id)} aria-label={t('قارن', 'Compare')}><Scale size={16} /></button></div></div>
    </div>
  </article>;
}

/** Blueprint-inspired scroll indicator: a floor plan that draws itself as you scroll. */
function BlueprintScroll() {
  const { scroller } = useAbaad();
  const [p, setP] = useState(0);
  useEffect(() => {
    const el = scroller.current; if (!el) return;
    const fn = () => setP(el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight));
    el.addEventListener('scroll', fn, { passive: true }); return () => el.removeEventListener('scroll', fn);
  }, [scroller]);
  const len = 1000;
  return <div className="ab-blueprint" aria-hidden="true">
    <svg viewBox="0 0 60 160"><path d="M6 6 H54 V154 H6 Z M6 60 H34 V6 M34 60 V100 H54 M6 100 H24 V154 M24 120 H54" fill="none" stroke="currentColor" strokeWidth="1.6" pathLength={len} strokeDasharray={len} strokeDashoffset={len * (1 - p)} /></svg>
    <span>{Math.round(p * 100)}%</span>
  </div>;
}

// ── 1. Home ────────────────────────────────────────────────────────────────
export function HomePage() {
  const { t, l, lang, go } = useAbaad();
  const [hero] = useState<HeroHandle>({});
  const [time, setTime] = useState<Time>('sunset');
  const build = useMemo(() => heroScene(hero, projects[0].palette), [hero]);
  const minPrice = (id: string) => Math.min(...units.filter(u => u.project === id).map(u => u.price));
  return <>
    <BlueprintScroll />
    <section className="ab-hero">
      <ThreeStage build={build} label={t('مشهد ثلاثي الأبعاد لمجمع سكني', '3D residential community scene')} className="ab-hero-stage" />
      <div className="ab-hero-copy">
        <span className="ab-kicker">ABAAD REAL ESTATE</span>
        <h1 className="ab-reveal">{t('لا تتخيل منزلك القادم،', 'Don’t imagine your next home,')}<br /><em>{t('عِش التجربة.', 'live it.')}</em></h1>
        <p className="ab-reveal d2">{t('مجتمعات سكنية مستوحاة من العمارة السعودية المعاصرة، تستكشفها ثلاثية الأبعاد قبل أن تقرر.', 'Communities inspired by contemporary Saudi architecture — explore them in 3D before you decide.')}</p>
        <div className="ab-hero-actions ab-reveal d3">
          <button className="ab-btn gold" onClick={() => go('projects')}>{t('استكشف مشاريعنا', 'Explore our projects')}</button>
          <button className="ab-btn ghost" onClick={() => go('tour')}><Footprints size={16} />{t('ابدأ جولتك الافتراضية', 'Start your virtual tour')}</button>
          <button className="ab-btn ghost" onClick={() => go('contact')}>{t('اعثر على منزلك', 'Find your home')}</button>
        </div>
      </div>
      <div className="ab-hero-time"><TimeSwitch value={time} times={['morning', 'sunset', 'night']} onChange={x => { setTime(x); hero.setTime?.(x); }} /></div>
      <small className="ab-hero-note">{t('مشهد إجرائي حي بدل الفيديو — اسحب لتغيير الزاوية', 'A live procedural scene instead of video — drag to change the view')}</small>
    </section>

    <section className="ab-journey">
      {[
        ['01', t('من الخارج', 'Outside'), t('شوارع داخلية هادئة، وأشجار محلية تظلل الممرات، وكتل حجرية تحترم المقياس الإنساني.', 'Calm internal streets, native trees shading the walks, and stone masses at a human scale.'), 'ext'],
        ['02', t('التفاصيل المعمارية', 'Architectural detail'), t('مشربيات تفلتر الضوء، وفتحات عميقة، وأفنية داخلية تخفض الحرارة بشكل طبيعي.', 'Mashrabiya that filter light, deep openings and courtyards that cool naturally.'), 'det'],
        ['03', t('إلى الداخل', 'Inside'), t('مساحات معيشة مرنة بخامات الرخام والخشب والحجر، تصممها بنفسك في استوديو التصميم.', 'Flexible living spaces in marble, wood and stone — design them yourself in the studio.'), 'int'],
      ].map(([n, h, d, k]) => <article key={n} className={'ab-journey-step ' + k}>
        <div className="ab-journey-visual" aria-hidden="true"><i /><i /><i /><i /></div>
        <div><span>{n}</span><h2>{h}</h2><p>{d}</p>{k === 'int' && <button className="ab-btn" onClick={() => go('studio')}>{t('افتح استوديو التصميم', 'Open the design studio')}</button>}</div>
      </article>)}
    </section>

    <section className="ab-section">
      <div className="ab-head"><span className="ab-kicker">{t('مشاريعنا', 'OUR PROJECTS')}</span><h2>{t('ثلاثة مجتمعات، ثلاث هويات معمارية.', 'Three communities, three architectural identities.')}</h2></div>
      <div className="ab-project-trio">
        {projects.map(p => <button key={p.id} className="ab-project-tile" onClick={() => go('project/' + p.id)}>
          <ProjectArt p={p} hover /><div><small>{l(p.city)} · {l(p.status)}</small><h3>{l(p.name)}</h3><p>{l(p.tagline)}</p><b>{t('تبدأ من ', 'From ')}{sar(minPrice(p.id), lang)}</b></div>
        </button>)}
      </div>
    </section>

    <section className="ab-section ab-split dark">
      <div><span className="ab-kicker">{t('عن أبعاد', 'ABOUT ABAAD')}</span><h2>{t('نبني بهدوء، ونصمم للأجيال.', 'We build quietly and design for generations.')}</h2>
        <p>{t('شركة تطوير عقاري افتراضية تجمع الإرث المعماري المحلي مع تقنيات الاستدامة وكفاءة المساحات.', 'A fictional developer combining local heritage with sustainable technology and efficient space.')}</p>
        <button className="ab-btn gold" onClick={() => go('about')}>{t('فلسفتنا المعمارية', 'Our philosophy')}</button></div>
      <div className="ab-numbers"><Stat k={t('وحدة سكنية', 'Homes')} v={num(units.length, lang)} /><Stat k={t('مشاريع', 'Projects')} v={num(3, lang)} /><Stat k={t('مساحات خضراء', 'Green space')} v="38%" /><Stat k={t('توفير الطاقة المستهدف', 'Energy target')} v="-30%" /></div>
    </section>

    <section className="ab-section">
      <div className="ab-head"><span className="ab-kicker">{t('المرافق', 'AMENITIES')}</span><h2>{t('حياة متكاملة خلف البوابة.', 'Complete living behind the gate.')}</h2></div>
      <div className="ab-amenities">{[...new Map(projects.flatMap(p => p.facilities).map(f => [f.en, f])).values()].map(f => <span key={f.en}>{l(f)}</span>)}</div>
    </section>

    <section className="ab-section ab-cta">
      <h2>{t('احجز معاينتك — ميدانية أو افتراضية.', 'Book your viewing — on site or virtual.')}</h2>
      <div className="ab-hero-actions"><button className="ab-btn gold" onClick={() => go('booking')}><CalendarCheck size={16} />{t('احجز المعاينة', 'Book a viewing')}</button><button className="ab-btn ghost dark" onClick={() => go('finance')}><Calculator size={16} />{t('احسب التمويل', 'Estimate finance')}</button></div>
    </section>
  </>;
}

// ── 2. About ───────────────────────────────────────────────────────────────
export function AboutPage() {
  const { t, scroller } = useAbaad();
  const [hero] = useState<HeroHandle>({}); const [about] = useState<AboutHandle>({}); const sec = useRef<HTMLDivElement>(null);
  const heroBuild = useMemo(() => heroScene(hero, projects[2].palette), [hero]);
  const [part, setPart] = useState<string | null>(null);
  const [phase, setPhase] = useState(0);
  const build = useMemo(() => aboutScene(about, setPart), [about]);
  useEffect(() => {
    const el = scroller.current; if (!el) return;
    const fn = () => { const r = sec.current?.getBoundingClientRect(); if (!r) return; const p = 1 - (r.top + r.height * .3) / innerHeight; about.setProgress?.(Math.max(0, Math.min(1, p))); };
    el.addEventListener('scroll', fn, { passive: true }); fn(); return () => el.removeEventListener('scroll', fn);
  }, [scroller, about]);
  const principles: Record<string, [string, string, string, string]> = {
    podium: ['القاعدة الحجرية', 'Stone podium', 'ترسيخ المبنى بالأرض بخامة محلية تقلل الصيانة وتعكس الحرارة.', 'Grounds the building in a local material that reduces maintenance and reflects heat.'],
    courtyard: ['الفناء الداخلي', 'Courtyard', 'قلب المنزل: تهوية طبيعية وخصوصية وضوء غير مباشر.', 'The heart of the home: natural ventilation, privacy and indirect light.'],
    mass: ['الكتلة البسيطة', 'Simple mass', 'أحجام صافية تقلل الأسطح المعرضة للشمس وتنظم الفراغات.', 'Pure volumes that reduce sun-exposed surfaces and organise space.'],
    mashrabiya: ['المشربية', 'Mashrabiya', 'تفلتر الضوء وتحفظ الخصوصية وتخفض الحمل الحراري.', 'Filters light, preserves privacy and lowers cooling loads.'],
    roof: ['السقف المظلل', 'Shaded roof', 'سطح مستخدم مظلل يمكن تجهيزه بألواح شمسية.', 'A usable shaded roof ready for solar panels.'],
  };
  const phases: [string, string, string, string][] = [
    ['الفكرة ودراسة الموقع', 'Idea & site study', 'تحليل المناخ والاتجاهات والاحتياج السكني.', 'Climate, orientation and housing-need analysis.'],
    ['التصميم المعماري', 'Architectural design', 'مخطط عام ونماذج ثلاثية الأبعاد ومراجعات مع العملاء.', 'Masterplan, 3D models and client reviews.'],
    ['التراخيص والتمويل', 'Permits & finance', 'اعتمادات افتراضية وخطة تمويل للمشروع.', 'Fictional approvals and project funding plan.'],
    ['الإنشاء', 'Construction', 'تنفيذ مرحلي مع تقارير تقدم شهرية.', 'Phased build with monthly progress reports.'],
    ['التشطيب والتخصيص', 'Finishing & customisation', 'اختيارات العميل من استوديو التصميم.', 'Client choices from the design studio.'],
    ['التسليم وما بعده', 'Handover & beyond', 'تسليم موثق وضمانات وخدمات ما بعد البيع.', 'Documented handover, warranties and aftercare.'],
  ];
  return <>
    <section className="ab-banner"><ThreeStage build={heroBuild} label={t('بانوراما معمارية', 'Architectural panorama')} /><div><span className="ab-kicker">{t('فلسفتنا', 'OUR PHILOSOPHY')}</span><h1>{t('العمارة التي تتنفس.', 'Architecture that breathes.')}</h1></div></section>
    <section className="ab-section ab-editorial">
      <div><span className="ab-kicker">{t('القصة', 'THE STORY')}</span><h2>{t('بدأت أبعاد من سؤال بسيط: كيف نعيد الفناء إلى البيت السعودي؟', 'Abaad began with one question: how do we bring the courtyard back to the Saudi home?')}</h2></div>
      <p>{t('أبعاد شركة افتراضية أُنشئت لعرض قدرات التجارب الرقمية. تخيلنا فريقًا من المعماريين والمهندسين يجمع بين الذاكرة المعمارية النجدية والحجازية ومتطلبات العائلة المعاصرة، ويصمم مجتمعات تُمشى بالأقدام وتُعاش بالظل.', 'Abaad is a fictional company built to showcase digital experiences. We imagined architects and engineers combining Najdi and Hijazi memory with modern family needs, designing walkable, shaded communities.')}</p>
    </section>
    <section className="ab-section ab-values">
      {[[t('الرؤية', 'Vision'), t('أحياء تحترم الإنسان والمناخ.', 'Neighbourhoods that respect people and climate.')], [t('الرسالة', 'Mission'), t('منازل يمكن تجربتها رقميًا قبل بنائها.', 'Homes you can experience digitally before they are built.')], [t('القيم', 'Values'), t('الهدوء، الصدق، الإتقان، الاستدامة.', 'Calm, honesty, craft, sustainability.')]].map(([h, d]) => <div key={h}><h3>{h}</h3><p>{d}</p></div>)}
    </section>
    <section className="ab-section ab-split" ref={sec}>
      <div><span className="ab-kicker">{t('من المخطط إلى المجسم', 'FROM BLUEPRINT TO MODEL')}</span><h2>{t('مرّر ليتحول المخطط إلى مبنى، ثم اضغط على عناصره.', 'Scroll to raise the blueprint into a building, then tap its parts.')}</h2>
        <div className="ab-principles">{Object.entries(principles).map(([k, v]) => <button key={k} className={part === k ? 'on' : ''} onClick={() => { setPart(k); about.focus?.(k); }}>{t(v[0], v[1])}</button>)}</div>
        <div className="ab-principle-info" aria-live="polite">{part ? <><h3>{t(principles[part][0], principles[part][1])}</h3><p>{t(principles[part][2], principles[part][3])}</p></> : <p>{t('اختر عنصرًا من المجسم أو القائمة.', 'Pick a part of the model or the list.')}</p>}</div>
        <h3 className="ab-sub">{t('الاستدامة وكفاءة المساحات', 'Sustainability & space efficiency')}</h3>
        <ul className="ab-list"><li>{t('توجيه المباني لتقليل الكسب الحراري بنسبة مستهدفة 30%', 'Orientation targets 30% less heat gain')}</li><li>{t('إعادة استخدام المياه الرمادية للري', 'Grey-water reuse for irrigation')}</li><li>{t('مخططات مرنة تقلل الممرات المهدرة', 'Flexible plans with minimal wasted corridors')}</li></ul>
      </div>
      <div className="ab-stage-box tall"><ThreeStage build={build} label={t('مجسم المبادئ المعمارية', 'Architectural principles model')} /></div>
    </section>
    <section className="ab-section">
      <div className="ab-head"><span className="ab-kicker">{t('مراحل التطوير', 'DEVELOPMENT PHASES')}</span><h2>{t('من الفكرة إلى التسليم', 'From idea to handover')}</h2></div>
      <div className="ab-timeline" role="tablist">{phases.map((x, i) => <button key={i} role="tab" aria-selected={phase === i} className={phase >= i ? 'done' : ''} onClick={() => setPhase(i)}><i>{i + 1}</i><span>{t(x[0], x[1])}</span></button>)}</div>
      <div className="ab-timeline-body" role="tabpanel"><h3>{t(phases[phase][0], phases[phase][1])}</h3><p>{t(phases[phase][2], phases[phase][3])}</p><div className="ab-progress"><i style={{ width: ((phase + 1) / phases.length * 100) + '%' }} /></div></div>
    </section>
    <section className="ab-section">
      <div className="ab-head"><span className="ab-kicker">{t('فريق افتراضي', 'A FICTIONAL TEAM')}</span><h2>{t('أدوار، لا أشخاص حقيقيون.', 'Roles, not real people.')}</h2></div>
      <div className="ab-team">{[['المعماري الرئيسي', 'Lead architect'], ['مهندس الاستدامة', 'Sustainability engineer'], ['مصممة الداخلية', 'Interior designer'], ['مدير المشاريع', 'Project manager']].map(([a, b], i) => <div key={a}><svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="22" r="11" fill="#C8B69E" /><path d="M10 56 C12 38 48 38 50 56" fill={['#35433D', '#A78A60', '#C8B69E', '#1C2522'][i]} /></svg><b>{t(a, b)}</b><small>{t('شخصية توضيحية', 'Illustrative persona')}</small></div>)}</div>
    </section>
  </>;
}

// ── 3. Projects explorer ───────────────────────────────────────────────────
export function ProjectsPage() {
  const { t, l, lang, go, fav, toggleFav } = useAbaad();
  const [mode, setMode] = useState<'cards' | 'list' | 'map'>('cards');
  const [f, setF] = useState({ city: 'all', kind: 'all', maxPrice: 4_000_000, minArea: 0, beds: 0, status: 'all', available: false });
  const [cmp, setCmp] = useState<string[]>([]);
  const stats = (id: string) => { const us = units.filter(u => u.project === id); const av = us.filter(u => u.status === 'available'); return { min: Math.min(...us.map(u => u.price)), max: Math.max(...us.map(u => u.price)), amin: Math.min(...us.map(u => u.area)), amax: Math.max(...us.map(u => u.area)), bmax: Math.max(...us.map(u => u.beds)), avail: av.length, total: us.length }; };
  const list = projects.filter(p => { const s = stats(p.id); const us = units.filter(u => u.project === p.id && u.price <= f.maxPrice && u.area >= f.minArea && u.beds >= f.beds && (f.kind === 'all' || u.kind === f.kind) && (!f.available || u.status === 'available')); return (f.city === 'all' || p.city.en === f.city) && (f.status === 'all' || p.statusKey === f.status) && us.length > 0 && s.total > 0; });
  const set = (k: keyof typeof f, v: string | number | boolean) => setF(x => ({ ...x, [k]: v }));
  return <section className="ab-section ab-page">
    <div className="ab-head"><span className="ab-kicker">{t('مستكشف المشاريع', 'PROPERTY EXPLORER')}</span><h1>{t('المشاريع العقارية', 'Our projects')}</h1></div>
    <div className="ab-filters">
      <label>{t('المدينة', 'City')}<select value={f.city} onChange={e => set('city', e.target.value)}><option value="all">{t('الكل', 'All')}</option>{projects.map(p => <option key={p.id} value={p.city.en}>{l(p.city)}</option>)}</select></label>
      <label>{t('نوع العقار', 'Type')}<select value={f.kind} onChange={e => set('kind', e.target.value)}><option value="all">{t('الكل', 'All')}</option>{Object.entries(kindLabel).map(([k, v]) => <option key={k} value={k}>{l(v)}</option>)}</select></label>
      <label>{t('أعلى سعر', 'Max price')}: {sar(f.maxPrice, lang)}<input type="range" min={700000} max={4000000} step={50000} value={f.maxPrice} onChange={e => set('maxPrice', +e.target.value)} /></label>
      <label>{t('أقل مساحة', 'Min area')}: {f.minArea} {t('م²', 'm²')}<input type="range" min={0} max={500} step={10} value={f.minArea} onChange={e => set('minArea', +e.target.value)} /></label>
      <label>{t('الغرف', 'Bedrooms')}<select value={f.beds} onChange={e => set('beds', +e.target.value)}>{[0, 1, 2, 3, 4, 5, 6].map(n => <option key={n} value={n}>{n ? n + '+' : t('الكل', 'Any')}</option>)}</select></label>
      <label>{t('حالة المشروع', 'Status')}<select value={f.status} onChange={e => set('status', e.target.value)}><option value="all">{t('الكل', 'All')}</option><option value="ready">{t('جاهز', 'Ready')}</option><option value="construction">{t('قيد الإنشاء', 'Under construction')}</option><option value="offplan">{t('على الخارطة', 'Off-plan')}</option></select></label>
      <label className="ab-check"><input type="checkbox" checked={f.available} onChange={e => set('available', e.target.checked)} />{t('وحدات متوفرة فقط', 'Available units only')}</label>
      <div className="ab-seg" role="group" aria-label={t('وضع العرض', 'View mode')}>{([['cards', Grid3x3, 'بطاقات', 'Cards'], ['list', List, 'قائمة', 'List'], ['map', MapIcon, 'خريطة', 'Map']] as const).map(([k, I, a, b]) => <button key={k} className={mode === k ? 'on' : ''} aria-pressed={mode === k} onClick={() => setMode(k)}><I size={15} />{t(a, b)}</button>)}</div>
    </div>
    <p className="ab-count" role="status">{num(list.length, lang)} {t('مشاريع مطابقة', 'matching projects')}</p>
    {!list.length && <div className="ab-empty"><p>{t('لا توجد مشاريع مطابقة. جرّب توسيع نطاق السعر أو المساحة.', 'No matching projects. Try widening the price or area range.')}</p><button className="ab-btn" onClick={() => setF({ city: 'all', kind: 'all', maxPrice: 4_000_000, minArea: 0, beds: 0, status: 'all', available: false })}>{t('إعادة التصفية', 'Reset filters')}</button></div>}
    {mode === 'cards' && <div className="ab-project-grid">{list.map(p => { const s = stats(p.id); return <article key={p.id} className="ab-pcard">
      <button className="ab-pcard-art" onClick={() => go('project/' + p.id)} aria-label={l(p.name)}><ProjectArt p={p} hover /></button>
      <div className="ab-pcard-body"><small>{l(p.city)} · {l(p.status)}</small><h3>{l(p.name)}</h3><p>{l(p.tagline)}</p>
        <div className="ab-unit-specs"><span>{sar(s.min, lang)} – {sar(s.max, lang)}</span><span>{s.amin}–{s.amax} {t('م²', 'm²')}</span><span>{num(s.avail, lang)}/{num(s.total, lang)} {t('متاح', 'available')}</span></div>
        <div className="ab-unit-foot"><button className="ab-btn small" onClick={() => go('project/' + p.id)}>{t('التفاصيل', 'Details')}</button>
          <div><button className={'ab-icon' + (fav.includes(p.id) ? ' on' : '')} onClick={() => toggleFav(p.id)} aria-pressed={fav.includes(p.id)} aria-label={t('المفضلة', 'Favourite')}><Heart size={16} /></button>
            <label className="ab-check small"><input type="checkbox" checked={cmp.includes(p.id)} onChange={() => setCmp(c => c.includes(p.id) ? c.filter(x => x !== p.id) : [...c, p.id].slice(-3))} />{t('قارن', 'Compare')}</label></div></div></div>
    </article>; })}</div>}
    {mode === 'list' && <table className="ab-table"><thead><tr><th>{t('المشروع', 'Project')}</th><th>{t('المدينة', 'City')}</th><th>{t('الحالة', 'Status')}</th><th>{t('الأسعار', 'Prices')}</th><th>{t('المساحات', 'Areas')}</th><th>{t('المتاح', 'Available')}</th><th /></tr></thead>
      <tbody>{list.map(p => { const s = stats(p.id); return <tr key={p.id}><td><b>{l(p.name)}</b></td><td>{l(p.city)}</td><td>{l(p.status)}</td><td>{sar(s.min, lang)} – {sar(s.max, lang)}</td><td>{s.amin}–{s.amax}</td><td>{s.avail}/{s.total}</td><td><button className="ab-btn small" onClick={() => go('project/' + p.id)}>{t('عرض', 'View')}</button></td></tr>; })}</tbody></table>}
    {mode === 'map' && <div className="ab-map"><svg viewBox="0 0 100 80" role="img" aria-label={t('خريطة تخطيطية للمملكة', 'Schematic map of Saudi Arabia')}>
      <path d="M12 30 L30 12 L58 10 L80 22 L92 40 L86 60 L66 72 L40 74 L22 64 L10 48 Z" fill="#E9E2D4" stroke="#C8B69E" strokeWidth=".6" />
      <text x="50" y="44" fontSize="3" fill="#A78A60" textAnchor="middle">{t('خريطة تخطيطية — ليست بمقياس', 'Schematic map — not to scale')}</text>
      {list.map(p => <g key={p.id} className="ab-pin" role="button" tabIndex={0} onClick={() => go('project/' + p.id)} onKeyDown={e => e.key === 'Enter' && go('project/' + p.id)}><circle cx={p.map.x} cy={p.map.y} r="2.4" fill="#35433D" /><circle cx={p.map.x} cy={p.map.y} r="4.5" fill="none" stroke="#A78A60" strokeWidth=".5" /><text x={p.map.x} y={p.map.y - 5} fontSize="3.2" textAnchor="middle" fill="#1C2522">{l(p.name)}</text></g>)}
    </svg></div>}
    {cmp.length > 1 && <div className="ab-project-compare"><h3>{t('مقارنة المشاريع', 'Project comparison')}</h3><table className="ab-table"><tbody>
      <tr><th /> {cmp.map(id => <th key={id}>{l(projectById(id)!.name)}</th>)}</tr>
      <tr><td>{t('المدينة', 'City')}</td>{cmp.map(id => <td key={id}>{l(projectById(id)!.city)}</td>)}</tr>
      <tr><td>{t('أقل سعر', 'From')}</td>{cmp.map(id => <td key={id}>{sar(stats(id).min, lang)}</td>)}</tr>
      <tr><td>{t('المساحات', 'Areas')}</td>{cmp.map(id => <td key={id}>{stats(id).amin}–{stats(id).amax}</td>)}</tr>
      <tr><td>{t('الوحدات المتاحة', 'Available')}</td>{cmp.map(id => <td key={id}>{stats(id).avail}</td>)}</tr>
      <tr><td>{t('التسليم', 'Delivery')}</td>{cmp.map(id => <td key={id}>{projectById(id)!.delivery}</td>)}</tr>
      <tr><td>{t('المرافق', 'Amenities')}</td>{cmp.map(id => <td key={id}>{projectById(id)!.facilities.length}</td>)}</tr>
    </tbody></table></div>}
  </section>;
}

function FloorPlanSvg({ floor, onRoom, active }: { floor: number; onRoom?: (id: string) => void; active?: string | null }) {
  const { l, t } = useAbaad();
  const rooms = villaRooms.filter(r => r.floor === floor);
  return <svg className="ab-plan" viewBox="-6.5 -5.5 13 11" role="img" aria-label={t('مخطط هندسي ثنائي الأبعاد', '2D floor plan')}>
    <rect x="-6" y="-5" width="12" height="10" fill="#F5F1E8" stroke="#35433D" strokeWidth=".08" />
    {rooms.map(r => <g key={r.id} role="button" tabIndex={0} onClick={() => onRoom?.(r.id)} onKeyDown={e => e.key === 'Enter' && onRoom?.(r.id)} className="ab-plan-room">
      <rect x={r.x - r.w / 2} y={r.z - r.d / 2} width={r.w} height={r.d} fill={active === r.id ? '#E7D3A6' : r.color} stroke="#35433D" strokeWidth=".06" />
      <text x={r.x} y={r.z} fontSize=".42" textAnchor="middle" fill="#1C2522">{l(r.name)}</text>
      <text x={r.x} y={r.z + .55} fontSize=".34" textAnchor="middle" fill="#6b6b6b">{(r.w * r.d).toFixed(1)} {t('م²', 'm²')}</text>
    </g>)}
  </svg>;
}

// ── 4. Project details ─────────────────────────────────────────────────────
export function ProjectPage({ id }: { id?: string }) {
  const { t, l, lang, go } = useAbaad();
  const p = projectById(id || '') || projects[0];
  const [h] = useState<HotspotHandle>({});
  const [spot, setSpot] = useState<string | null>(null);
  const build = useMemo(() => projectModelScene(p, h, x => { setSpot(x); h.focus?.(x); }), [p, h]);
  const us = units.filter(u => u.project === p.id);
  const hs = p.hotspots.find(x => x.id === spot);
  return <>
    <section className="ab-banner small"><ProjectArt p={p} /><div><span className="ab-kicker">{l(p.city)} · {l(p.district)}</span><h1>{l(p.name)}</h1><p>{l(p.tagline)}</p></div></section>
    <section className="ab-section ab-split">
      <div>
        <p className="ab-lead">{l(p.description)}</p>
        <div className="ab-numbers"><Stat k={t('الحالة', 'Status')} v={l(p.status)} /><Stat k={t('التسليم', 'Delivery')} v={p.delivery} /><Stat k={t('الأسعار من', 'Prices from')} v={sar(Math.min(...us.map(u => u.price)), lang)} /><Stat k={t('المساحات', 'Areas')} v={`${Math.min(...us.map(u => u.area))}–${Math.max(...us.map(u => u.area))} ${t('م²', 'm²')}`} /></div>
        <h3 className="ab-sub">{t('أنواع الوحدات', 'Unit types')}</h3><div className="ab-amenities">{p.kinds.map(k => <span key={k}>{l(kindLabel[k])}</span>)}</div>
        <h3 className="ab-sub">{t('المرافق', 'Amenities')}</h3><div className="ab-amenities">{p.facilities.map(f => <span key={f.en}>{l(f)}</span>)}</div>
        <h3 className="ab-sub">{t('الهوية المعمارية', 'Architecture')}</h3><p>{l(p.architecture)}</p>
        <div className="ab-hero-actions"><button className="ab-btn" onClick={() => go('masterplan/' + p.id)}><MapIcon size={16} />{t('المخطط العام', 'Masterplan')}</button><button className="ab-btn ghost dark" onClick={() => go('tour')}><Footprints size={16} />{t('الجولة الافتراضية', 'Virtual tour')}</button><button className="ab-btn ghost dark" onClick={() => go('units')}><Layers size={16} />{t('استعراض الوحدات', 'Browse units')}</button></div>
      </div>
      <div>
        <div className="ab-stage-box"><ThreeStage key={p.id} build={build} label={t('مجسم المشروع مع نقاط تفاعلية', 'Project model with hotspots')} />
          <div className="ab-stage-tools"><button onClick={() => { h.reset?.(); setSpot(null); }} aria-label={t('إعادة الضبط', 'Reset')}><RotateCcw size={15} /></button></div></div>
        <div className="ab-hotspots">{p.hotspots.map(x => <button key={x.id} className={spot === x.id ? 'on' : ''} onClick={() => { setSpot(x.id); h.focus?.(x.id); }}>{l(x.label)}</button>)}</div>
        <div className="ab-principle-info" aria-live="polite">{hs ? <><h3>{l(hs.label)}</h3><p>{l(hs.info)}</p></> : <p>{t('اضغط نقطة ذهبية على المجسم لعرض تفاصيلها. اسحب للتدوير وقرّب بالعجلة أو اللمس.', 'Tap a gold point on the model for details. Drag to rotate; pinch or scroll to zoom.')}</p>}</div>
      </div>
    </section>
    <section className="ab-section">
      <div className="ab-head"><span className="ab-kicker">{t('المخططات', 'PLANS')}</span><h2>{t('المخطط النموذجي للوحدة', 'Typical unit plan')}</h2></div>
      <div className="ab-plans"><div><h4>{t('الطابق الأرضي', 'Ground floor')}</h4><FloorPlanSvg floor={0} /></div><div><h4>{t('الطابق الأول', 'First floor')}</h4><FloorPlanSvg floor={1} /></div></div>
    </section>
    <section className="ab-section">
      <div className="ab-head"><span className="ab-kicker">{t('حالة الوحدات', 'UNIT AVAILABILITY')}</span><h2>{num(us.filter(u => u.status === 'available').length, lang)} {t('وحدة متاحة', 'units available')}</h2></div>
      <div className="ab-unit-grid">{us.map(u => <UnitCard key={u.id} u={u} />)}</div>
    </section>
  </>;
}

// ── 5. Masterplan ──────────────────────────────────────────────────────────
export function MasterplanPage({ id }: { id?: string }) {
  const { t, l, lang, go, toggleCompare, compare } = useAbaad();
  const p = projectById(id || '') || projects[0];
  const [h] = useState<MasterHandle>({});
  const [sel, setSel] = useState<string | null>(null);
  const list = units.filter(u => u.project === p.id);
  const build = useMemo(() => masterplanScene(list, h, setSel), [p.id, h]); // eslint-disable-line react-hooks/exhaustive-deps
  const u = sel ? unitById(sel) : null;
  return <section className="ab-section ab-page">
    <div className="ab-head"><span className="ab-kicker">{t('المخطط العام التفاعلي', 'INTERACTIVE MASTERPLAN')}</span><h1>{l(p.name)}</h1></div>
    <div className="ab-seg wrap" role="group">{projects.map(x => <button key={x.id} className={x.id === p.id ? 'on' : ''} onClick={() => { setSel(null); go('masterplan/' + x.id); }}>{l(x.name)}</button>)}</div>
    <div className="ab-master">
      <div className="ab-stage-box xl"><ThreeStage key={p.id} build={build} label={t('مخطط عام ثلاثي الأبعاد قابل للتحديد', 'Selectable 3D masterplan')} />
        <div className="ab-stage-tools">
          <button onClick={() => h.view?.('top')}>{t('علوي', 'Top')}</button><button onClick={() => h.view?.('3d')}><Box size={15} />3D</button>
          <button onClick={() => h.zoom?.(.75)} aria-label={t('تكبير', 'Zoom in')}><Plus size={15} /></button><button onClick={() => h.zoom?.(1.3)} aria-label={t('تصغير', 'Zoom out')}><Minus size={15} /></button>
          <button onClick={() => { h.reset?.(); setSel(null); }} aria-label={t('إعادة الضبط', 'Reset')}><RotateCcw size={15} /></button>
        </div>
        <div className="ab-legend">{(['available', 'reserved', 'sold'] as const).map(s => <span key={s}><i style={{ background: statusColor[s] }} />{l(statusLabel[s])}</span>)}</div>
        <small className="ab-stage-hint">{t('اسحب للتدوير، وبإصبعين للتحريك والتكبير، واضغط أي مبنى.', 'Drag to orbit, two fingers to pan/zoom, tap any building.')}</small>
      </div>
      <aside className="ab-info-panel" aria-live="polite">
        {u ? <>
          <span className="ab-dot" style={{ background: statusColor[u.status] }}>{l(statusLabel[u.status])}</span>
          <h3>{l(u.name)}</h3><small>{u.id} · {l(kindLabel[u.kind])} · {t('واجهة ', 'Facing ')}{l(u.orientation)}</small>
          <div className="ab-numbers ab-compact"><Stat k={t('المساحة', 'Area')} v={u.area + ' ' + t('م²', 'm²')} /><Stat k={t('الغرف', 'Beds')} v={String(u.beds)} /><Stat k={t('دورات المياه', 'Baths')} v={String(u.baths)} /><Stat k={t('السعر التجريبي', 'Sample price')} v={sar(u.price, lang)} /></div>
          <div className="ab-hero-actions"><button className="ab-btn small" onClick={() => go('unit/' + u.id)}><Eye size={15} />{t('تفاصيل الوحدة', 'Unit details')}</button>
            <button className="ab-btn small ghost dark" onClick={() => toggleCompare(u.id)}><Scale size={15} />{compare.includes(u.id) ? t('في المقارنة', 'In comparison') : t('أضف للمقارنة', 'Compare')}</button>
            {u.status !== 'sold' && <button className="ab-btn small ghost dark" onClick={() => go('booking?unit=' + u.id)}><CalendarCheck size={15} />{t('احجز معاينة', 'Book viewing')}</button>}</div>
        </> : <><h3>{t('اختر وحدة', 'Select a unit')}</h3><p>{t('المباني الملونة قابلة للتحديد. الأخضر متاح، والبرتقالي محجوز، والرمادي غير متاح.', 'Coloured buildings are selectable. Green is available, orange reserved, grey unavailable.')}</p>
          <ul className="ab-mini-list">{list.map(x => <li key={x.id}><button onClick={() => { setSel(x.id); h.select?.(x.id); }}><i style={{ background: statusColor[x.status] }} />{x.id} — {l(x.name)}</button></li>)}</ul></>}
      </aside>
    </div>
  </section>;
}

// ── 6. Units ───────────────────────────────────────────────────────────────
export function UnitsPage() {
  const { t, l, lang, unitPreset, setUnitPreset, query, fav } = useAbaad();
  const [f, setF] = useState<UnitFilter>(() => ({ ...defaultUnitFilter, ...(unitPreset || {}) }));
  const [favOnly, setFavOnly] = useState(query.get('fav') === '1');
  useEffect(() => { if (unitPreset) setUnitPreset(null); }, [unitPreset, setUnitPreset]);
  const set = <K extends keyof UnitFilter>(k: K, v: UnitFilter[K]) => setF(x => ({ ...x, [k]: v }));
  const list = units.filter(u => (f.project === 'all' || u.project === f.project) && (f.kind === 'all' || u.kind === f.kind) && u.price <= f.maxPrice && u.area >= f.minArea && u.beds >= f.beds && u.baths >= f.baths && (!f.floors || u.floors === f.floors) && (!f.garden || u.garden) && (!f.pool || u.pool) && (!f.available || u.status === 'available') && (!favOnly || fav.includes(u.id)));
  return <section className="ab-section ab-page">
    <div className="ab-head"><span className="ab-kicker">{t('الفلل والشقق والدوبلكس', 'VILLAS · APARTMENTS · DUPLEXES')}</span><h1>{t('الوحدات العقارية', 'Units')}</h1></div>
    <div className="ab-filters">
      <label>{t('المشروع', 'Project')}<select value={f.project} onChange={e => set('project', e.target.value)}><option value="all">{t('الكل', 'All')}</option>{projects.map(p => <option key={p.id} value={p.id}>{l(p.name)}</option>)}</select></label>
      <label>{t('النوع', 'Type')}<select value={f.kind} onChange={e => set('kind', e.target.value)}><option value="all">{t('الكل', 'All')}</option>{Object.entries(kindLabel).map(([k, v]) => <option key={k} value={k}>{l(v)}</option>)}</select></label>
      <label>{t('أعلى سعر', 'Max price')}: {sar(f.maxPrice, lang)}<input type="range" min={700000} max={4000000} step={50000} value={f.maxPrice} onChange={e => set('maxPrice', +e.target.value)} /></label>
      <label>{t('أقل مساحة', 'Min area')}: {f.minArea}<input type="range" min={0} max={550} step={10} value={f.minArea} onChange={e => set('minArea', +e.target.value)} /></label>
      <label>{t('غرف النوم', 'Bedrooms')}<select value={f.beds} onChange={e => set('beds', +e.target.value)}>{[0, 1, 2, 3, 4, 5, 6].map(n => <option key={n} value={n}>{n ? n + '+' : t('الكل', 'Any')}</option>)}</select></label>
      <label>{t('دورات المياه', 'Bathrooms')}<select value={f.baths} onChange={e => set('baths', +e.target.value)}>{[0, 1, 2, 3, 4, 5, 6].map(n => <option key={n} value={n}>{n ? n + '+' : t('الكل', 'Any')}</option>)}</select></label>
      <label>{t('الطوابق', 'Floors')}<select value={f.floors} onChange={e => set('floors', +e.target.value)}>{[0, 1, 2, 3].map(n => <option key={n} value={n}>{n || t('الكل', 'Any')}</option>)}</select></label>
      <label className="ab-check"><input type="checkbox" checked={f.garden} onChange={e => set('garden', e.target.checked)} />{t('حديقة', 'Garden')}</label>
      <label className="ab-check"><input type="checkbox" checked={f.pool} onChange={e => set('pool', e.target.checked)} />{t('مسبح', 'Pool')}</label>
      <label className="ab-check"><input type="checkbox" checked={f.available} onChange={e => set('available', e.target.checked)} />{t('المتاح فقط', 'Available only')}</label>
      <label className="ab-check"><input type="checkbox" checked={favOnly} onChange={e => setFavOnly(e.target.checked)} />{t('المفضلة', 'Favourites')}</label>
      <button className="ab-btn small ghost dark" onClick={() => { setF(defaultUnitFilter); setFavOnly(false); }}>{t('إعادة', 'Reset')}</button>
    </div>
    <p className="ab-count" role="status">{num(list.length, lang)} {t('وحدة', 'units')}</p>
    {list.length ? <div className="ab-unit-grid">{list.map(u => <UnitCard key={u.id} u={u} />)}</div> : <div className="ab-empty"><p>{favOnly && !fav.length ? t('لم تحفظ أي وحدة في المفضلة بعد.', 'You have no favourites yet.') : t('لا توجد وحدات مطابقة.', 'No matching units.')}</p></div>}
  </section>;
}

// ── Unit details with explodable villa ─────────────────────────────────────
function useVillaBuild(handle:VillaHandle,onRoom:(room:string|null)=>void,projectId:string){
  return useMemo(()=>villaScene(handle,onRoom,(projectById(projectId)??projects[0]).palette),[handle,onRoom,projectId]);
}
export function UnitPage({ id }: { id?: string }) {
  const { t, l, lang, go, fav, toggleFav, compare, toggleCompare } = useAbaad();
  const u = unitById(id || '');
  const [h] = useState<VillaHandle>({});
  const [room, setRoom] = useState<string | null>(null);
  const [explode, setExplode] = useState(0);
  const [roof, setRoof] = useState(true);
  const [hidden, setHidden] = useState<number[]>([]);
  const [view, setView] = useState<'3d' | 'plan'>('3d');
  const p = u ? projectById(u.project)! : projects[0];
  const projectId = u?.project ?? projects[0].id;
  const build = useVillaBuild(h,setRoom,projectId);
  if (!u) return <section className="ab-section ab-empty"><h2>{t('الوحدة غير موجودة', 'Unit not found')}</h2><button className="ab-btn" onClick={() => go('units')}>{t('كل الوحدات', 'All units')}</button></section>;
  const r = villaRooms.find(x => x.id === room);
  return <section className="ab-section ab-page">
    <div className="ab-head"><span className="ab-kicker">{l(p.name)} · {u.id}</span><h1>{l(u.name)}</h1></div>
    <div className="ab-master">
      <div className="ab-stage-box xl"><ThreeStage build={build} label={t('مجسم فيلا قابل للتفكيك', 'Explodable villa model')} />
        <div className="ab-stage-tools"><button onClick={() => { h.reset?.(); setExplode(0); setRoof(true); setHidden([]); setRoom(null); setView('3d'); }} aria-label={t('إعادة الضبط', 'Reset')}><RotateCcw size={15} /></button></div>
        <small className="ab-stage-hint">{t('نموذج توضيحي لتوزيع الفراغات — اضغط أي غرفة', 'Illustrative layout model — tap any room')}</small>
      </div>
      <aside className="ab-info-panel">
        <label>{t('تفكيك الطوابق (Exploded View)', 'Exploded view')}<input type="range" min={0} max={1} step={.01} value={explode} onChange={e => { setExplode(+e.target.value); h.setExplode?.(+e.target.value); }} /></label>
        <div className="ab-toggles">
          <button className={roof ? 'on' : ''} aria-pressed={roof} onClick={() => { setRoof(!roof); h.setRoof?.(!roof); }}>{roof ? t('إزالة السقف', 'Remove roof') : t('إظهار السقف', 'Show roof')}</button>
          {[t('الأرضي', 'Ground'), t('الأول', 'First'), t('السطح', 'Roof terrace')].map((n, i) => <button key={i} className={hidden.includes(i) ? '' : 'on'} aria-pressed={!hidden.includes(i)} onClick={() => { const on = hidden.includes(i); setHidden(x => on ? x.filter(y => y !== i) : [...x, i]); h.setFloor?.(i, on); }}>{hidden.includes(i) ? t('إظهار ', 'Show ') : t('إخفاء ', 'Hide ')}{n}</button>)}
          <button className={view === 'plan' ? 'on' : ''} onClick={() => { const v = view === 'plan' ? '3d' : 'plan'; setView(v); h.view?.(v); }}>{view === 'plan' ? t('المنظور ثلاثي الأبعاد', '3D perspective') : t('المخطط ثنائي الأبعاد', '2D plan view')}</button>
        </div>
        <div className="ab-principle-info" aria-live="polite">{r ? <><h3>{l(r.name)}</h3><p>{t('المساحة', 'Area')}: <b>{(r.w * r.d).toFixed(1)} {t('م²', 'm²')}</b> · {r.w} × {r.d} {t('م', 'm')} · {t('الطابق', 'Floor')} {r.floor}</p></> : <p>{t('اختر غرفة من المجسم أو المخطط.', 'Pick a room on the model or plan.')}</p>}</div>
        <div className="ab-numbers ab-compact"><Stat k={t('السعر', 'Price')} v={sar(u.price, lang)} /><Stat k={t('المساحة', 'Area')} v={u.area + ' ' + t('م²', 'm²')} /><Stat k={t('الأرض', 'Land')} v={u.land ? u.land + ' ' + t('م²', 'm²') : '—'} /><Stat k={t('غرف/دورات', 'Beds/Baths')} v={`${u.beds}/${u.baths}`} /><Stat k={t('الطوابق', 'Floors')} v={String(u.floors)} /><Stat k={t('المواقف', 'Parking')} v={String(u.parking)} /></div>
        <span className="ab-dot" style={{ background: statusColor[u.status] }}>{l(statusLabel[u.status])}</span>
        <div className="ab-hero-actions">
          <button className={'ab-btn small' + (fav.includes(u.id) ? '' : ' ghost dark')} onClick={() => toggleFav(u.id)}><Heart size={15} />{t('المفضلة', 'Favourite')}</button>
          <button className={'ab-btn small' + (compare.includes(u.id) ? '' : ' ghost dark')} onClick={() => toggleCompare(u.id)}><Scale size={15} />{t('المقارنة', 'Compare')}</button>
          <button className="ab-btn small ghost dark" onClick={() => go('finance?price=' + u.price)}><Calculator size={15} />{t('التمويل', 'Finance')}</button>
          {u.status !== 'sold' && <button className="ab-btn small gold" onClick={() => go('booking?unit=' + u.id)}><CalendarCheck size={15} />{t('احجز معاينة', 'Book viewing')}</button>}
        </div>
      </aside>
    </div>
    <div className="ab-plans"><div><h4>{t('الطابق الأرضي', 'Ground floor')}</h4><FloorPlanSvg floor={0} active={room} onRoom={x => { setRoom(x); h.highlight?.(x); }} /></div><div><h4>{t('الطابق الأول', 'First floor')}</h4><FloorPlanSvg floor={1} active={room} onRoom={x => { setRoom(x); h.highlight?.(x); }} /></div></div>
  </section>;
}

// ── 7. Virtual tour ────────────────────────────────────────────────────────
export function TourPage() {
  const { t, l } = useAbaad();
  const [h] = useState<TourHandle>({}); const box = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState('living'); const [time, setTime] = useState<Time>('noon');
  const build = useMemo(() => tourScene(h, setRoom), [h]);
  const cur = tourRooms.find(r => r.id === room)!;
  return <section className="ab-section ab-page">
    <div className="ab-head"><span className="ab-kicker">{t('جولة ثلاثية الأبعاد إجرائية', 'PROCEDURAL 3D TOUR')}</span><h1>{t('تجوّل داخل منزلك القادم', 'Walk inside your future home')}</h1>
      <p>{t('بيئة ثلاثية الأبعاد مبنية بالكود (وليست بانوراما مصورة). اسحب للنظر حولك، واستخدم الأسهم أو WASD للحركة، واضغط الدوائر الذهبية للانتقال بين الغرف.', 'A code-built 3D environment (not a photo panorama). Drag to look around, use arrows/WASD to move and tap gold rings to change rooms.')}</p></div>
    <div className="ab-master">
      <div className="ab-stage-box xl" ref={box}><ThreeStage build={build} label={t('جولة افتراضية داخل فيلا', 'Virtual villa tour')} />
        <div className="ab-stage-tools"><button onClick={() => h.reset?.()} aria-label={t('إعادة الكاميرا', 'Reset camera')}><RotateCcw size={15} /></button><button onClick={() => box.current?.requestFullscreen?.().catch(() => undefined)} aria-label={t('ملء الشاشة', 'Full screen')}><Maximize2 size={15} /></button></div>
        <div className="ab-room-label">{l(cur.name)}</div>
        <svg className="ab-minimap" viewBox="-21 -13 34 26" role="img" aria-label={t('خريطة مصغرة', 'Minimap')}>
          {tourRooms.map(r => <g key={r.id} role="button" tabIndex={0} onClick={() => h.goto?.(r.id)} onKeyDown={e => e.key === 'Enter' && h.goto?.(r.id)}><rect x={r.pos[0] - 3.5} y={r.pos[1] - 3.5} width="7" height="7" fill={r.id === room ? '#A78A60' : r.color} stroke="#1C2522" strokeWidth=".2" />{r.id === room && <circle cx={r.pos[0]} cy={r.pos[1]} r="1" fill="#1C2522" />}</g>)}
        </svg>
      </div>
      <aside className="ab-info-panel">
        <h3>{t('وقت اليوم', 'Time of day')}</h3>
        <TimeSwitch value={time} onChange={x => { setTime(x); h.setTime?.(x); }} />
        <p className="ab-muted">{t('تتغير الإضاءة الطبيعية والظلال وإضاءة الغرف الداخلية حسب الوقت.', 'Daylight, shadows and interior lamps change with the time of day.')}</p>
        <h3>{t('الغرف', 'Rooms')}</h3>
        <div className="ab-toggles">{tourRooms.map(r => <button key={r.id} className={room === r.id ? 'on' : ''} onClick={() => h.goto?.(r.id)}>{l(r.name)}</button>)}</div>
      </aside>
    </div>
  </section>;
}
