'use client';
// DAR — the intelligent real-estate concierge. Local knowledge base over the sample data only:
// it never invents properties or prices, and every action it performs stays inside the demo.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Mic, Send, Volume2, VolumeX, X } from 'lucide-react';
import { ThreeStage } from '../../features/portfolio/three/ThreeStage';
import { listen, sar, speak } from '../../features/portfolio/demoKit';
import { useAbaad, type UnitFilter } from './ctx';
import { kindLabel, projects, units, type Kind, type Unit } from './data';
import { robotScene, type RobotHandle, type RobotState } from './scenes';

type Action = { label: string; run: () => void };
type Msg = { from: 'dar' | 'me'; text: string; units?: Unit[]; actions?: Action[] };
type Prefs = { budget?: number; kind?: Kind | 'any'; beds?: number; area?: number; pool?: boolean; garden?: boolean; purpose?: string; amenitiesAsked?: boolean };
const SLOTS: (keyof Prefs)[] = ['budget', 'kind', 'beds', 'area', 'amenitiesAsked', 'purpose'];

const norm = (s: string) => s.toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
function parseMoney(q: string, askingBudget: boolean) {
  // Numbers followed by room/area units are never money; a bare number counts only while DAR asks for the budget.
  const cleaned = q.replace(/\d+\s*(غرف|غرفه|bed|br|rooms?|م2|م²|متر|sqm|m2|m²)/g, ' ');
  const m = cleaned.match(/(\d+(?:[.,]\d+)?)\s*(مليون|million|m\b|الف|ألف|k\b|thousand|ريال|sar)?/); if (!m) return undefined;
  if (!m[2] && !askingBudget && !/ميزاني|budget|سعر|price/.test(q)) return undefined;
  let n = parseFloat(m[1].replace(',', '.')); const u = m[2] || '';
  if (/مليون|million|^m$/.test(u)) n *= 1e6; else if (/الف|ألف|k|thousand/.test(u)) n *= 1e3; else if (n < 100) n *= 1e6;
  return n >= 200000 ? n : undefined;
}

export function DarPanel({ onClose, embedded = false }: { onClose?: () => void; embedded?: boolean }) {
  const { t, l, lang, go, toggleCompare, compare, setUnitPreset } = useAbaad();
  const [robot] = useState<RobotHandle>({});
  const build = useMemo(() => robotScene(robot), [robot]);
  const [muted, setMuted] = useState(true);
  const [state, setState] = useState<RobotState>('greet');
  const [prefs, setPrefs] = useState<Prefs>({});
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>(() => [{ from: 'dar', text: lang === 'ar' ? 'أهلًا بك، أنا دار، مستشارك العقاري الافتراضي في أبعاد. سأساعدك في العثور على منزل مناسب من مشاريعنا التجريبية. ما ميزانيتك التقريبية؟' : 'Welcome, I’m DAR, Abaad’s virtual property concierge. I’ll help you find a suitable home among our sample projects. What is your approximate budget?' }]);
  const list = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => { list.current?.scrollTo({ top: list.current.scrollHeight, behavior: 'smooth' }); }, [msgs]);
  useEffect(() => () => { clearTimeout(timer.current); if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel(); }, []);
  const mood = (s: RobotState) => { setState(s); robot.setState?.(s); };

  const question = (slot: keyof Prefs) => ({
    budget: t('ما ميزانيتك التقريبية بالريال؟ (مثال: 2.5 مليون)', 'What is your approximate budget in SAR? (e.g. 2.5 million)'),
    kind: t('أي نوع عقار تفضل: فيلا أم شقة أم دوبلكس؟ (أو "أي نوع")', 'Which type do you prefer: villa, apartment or duplex? (or “any”)'),
    beds: t('كم غرفة نوم تحتاج؟', 'How many bedrooms do you need?'),
    area: t('ما أقل مساحة مناسبة لك بالمتر المربع؟ (أو "لا يهم")', 'What is the minimum area in m²? (or “doesn’t matter”)'),
    amenitiesAsked: t('هل تفضّل مرافق معينة مثل حديقة خاصة أو مسبح؟', 'Any preferred amenities, like a private garden or pool?'),
    purpose: t('أخيرًا، هل الشراء للسكن أم للاستثمار؟', 'Finally, is this to live in or to invest?'),
  } as Record<string, string>)[slot as string];

  const recommend = (p: Prefs) => {
    const pool = units.filter(u => u.status !== 'sold' && (!p.budget || u.price <= p.budget * 1.05) && (!p.kind || p.kind === 'any' || u.kind === p.kind) && (!p.beds || u.beds >= p.beds) && (!p.area || u.area >= p.area) && (!p.pool || u.pool) && (!p.garden || u.garden));
    const score = (u: Unit) => (u.status === 'available' ? 2 : 0) + (p.budget ? 1 - Math.abs(p.budget - u.price) / p.budget : 0) + (p.purpose === 'invest' ? 1 / (u.price / u.area) * 1e4 : u.area / 600);
    return pool.sort((a, b) => score(b) - score(a)).slice(0, 3);
  };
  const filterFrom = (p: Prefs): Partial<UnitFilter> => ({ maxPrice: p.budget ? Math.min(4_000_000, Math.ceil(p.budget * 1.05 / 50000) * 50000) : 4_000_000, kind: p.kind && p.kind !== 'any' ? p.kind : 'all', beds: p.beds || 0, minArea: p.area || 0, pool: !!p.pool, garden: !!p.garden });

  function reply(q: string): Msg {
    const n = norm(q); const next = { ...prefs };
    const nav = (label: string, path: string): Action => ({ label, run: () => { go(path); if (!embedded) onClose?.(); } });
    // direct actions
    const proj = projects.find(p => n.includes(norm(p.name.ar)) || n.includes(p.name.en.toLowerCase()) || n.includes(norm(p.name.ar).replace('ال', '')));
    if (proj && /افتح|اعرض|open|show|مشروع|project/.test(n)) return { from: 'dar', text: t(`سأفتح لك صفحة ${proj.name.ar}.`, `Opening ${proj.name.en}.`), actions: [nav(t('فتح المشروع', 'Open project'), 'project/' + proj.id)] };
    if (/تمويل|قسط|حاسب|mortgage|finance|loan/.test(n)) { const top = recommend(next)[0]; return { from: 'dar', text: t('يمكنك تقدير القسط في حاسبة التمويل.', 'You can estimate the payment in the finance calculator.'), actions: [nav(t('فتح حاسبة التمويل', 'Open finance calculator'), 'finance' + (top ? '?price=' + top.price : ''))] }; }
    if (/جوله|جولة|tour|تجول/.test(n)) return { from: 'dar', text: t('تفضل بالجولة الافتراضية داخل الفيلا النموذجية.', 'Here is the virtual tour of the show villa.'), actions: [nav(t('فتح الجولة', 'Open tour'), 'tour')] };
    if (/احجز|حجز|معاينه|زياره|book|viewing|visit/.test(n)) return { from: 'dar', text: t('لنحجز معاينة تجريبية.', 'Let’s book a demo viewing.'), actions: [nav(t('حجز المعاينة', 'Book a viewing'), 'booking')] };
    if (/صمم|تصميم|ديكور|design|studio/.test(n)) return { from: 'dar', text: t('استوديو التصميم يتيح لك تغيير الخامات والأثاث مباشرة.', 'The design studio lets you change finishes and furniture live.'), actions: [nav(t('فتح الاستوديو', 'Open studio'), 'studio')] };
    if (/مرافق|amenit|facilit/.test(n) && !/حديقه|مسبح|garden|pool/.test(n)) return { from: 'dar', text: projects.map(p => `${l(p.name)}: ${p.facilities.map(l).join('، ')}`).join('\n') };
    if (/قارن|مقارنه|compare/.test(n)) { const top = recommend(next).filter(u => !compare.includes(u.id)).slice(0, 2); top.forEach(u => toggleCompare(u.id)); return { from: 'dar', text: top.length ? t(`أضفت ${top.map(u => u.id).join(' و ')} إلى المقارنة.`, `Added ${top.map(u => u.id).join(' and ')} to the comparison.`) : t('لا توجد وحدات جديدة مناسبة للإضافة.', 'No new matching units to add.'), actions: [nav(t('فتح المقارنة', 'Open comparison'), 'compare')] }; }
    if (/صفي|فلتر|filter|قائمه/.test(n)) { setUnitPreset(filterFrom(next)); return { from: 'dar', text: t('صفّيت قائمة الوحدات حسب تفضيلاتك.', 'I filtered the unit list by your preferences.'), actions: [{ label: t('عرض القائمة المصفاة', 'View filtered list'), run: () => { setUnitPreset(filterFrom(next)); go('units'); if (!embedded) onClose?.(); } }] }; }
    if (/^(ابدا|من جديد|restart|reset)/.test(n)) { setPrefs({}); return { from: 'dar', text: question('budget') }; }
    // slot filling
    const skip = /لا يهم|تخطي|اي نوع|any|skip|doesn|no preference|لا$/.test(n);
    const money = parseMoney(n, SLOTS.find(sl => prefs[sl] === undefined) === 'budget'); if (money) next.budget = money;
    if (/فيلا|فله|villa/.test(n)) next.kind = 'villa'; else if (/دوبلكس|duplex/.test(n)) next.kind = 'duplex'; else if (/شقه|apartment|flat/.test(n)) next.kind = 'apartment'; else if (/اي نوع|any type|any$/.test(n) && next.budget) next.kind = next.kind || 'any';
    const bm = n.match(/(\d+)\s*(غرف|غرفه|bed|br|rooms?)/); if (bm) next.beds = +bm[1];
    const am = n.match(/(\d{2,4})\s*(م2|م²|متر|sqm|m2|m²)/); if (am) next.area = +am[1];
    if (/مسبح|pool/.test(n)) { next.pool = true; next.amenitiesAsked = true; } if (/حديقه|garden/.test(n)) { next.garden = true; next.amenitiesAsked = true; }
    if (/سكن|عائل|live|family|home/.test(n)) next.purpose = 'live'; if (/استثمار|invest|ايجار|rent/.test(n)) next.purpose = 'invest';
    const pending = SLOTS.find(s => next[s] === undefined);
    if (pending && !money && !bm && !am && skip) { if (pending === 'kind') next.kind = 'any'; else if (pending === 'amenitiesAsked') next.amenitiesAsked = true; else if (pending === 'purpose') next.purpose = 'live'; else if (pending === 'area') next.area = 0; else if (pending === 'beds') next.beds = 0; else next.budget = 0; }
    else if (pending && /^\d+$/.test(n.trim())) { const v = +n.trim(); if (pending === 'beds') next.beds = v; else if (pending === 'area') next.area = v; }
    else if (pending === 'amenitiesAsked' && !next.amenitiesAsked && /لا|no/.test(n)) next.amenitiesAsked = true;
    const changed = JSON.stringify(next) !== JSON.stringify(prefs);
    setPrefs(next);
    const remaining = SLOTS.find(s => next[s] === undefined);
    if (!changed && !/اعرض|show|اقترح|recommend|نتائج|results/.test(n)) return { from: 'dar', text: t('أستطيع مساعدتك في الميزانية والنوع والغرف والمساحة والمرافق، أو فتح المشاريع والتمويل والجولة والحجز. ', 'I can help with budget, type, bedrooms, area and amenities, or open projects, finance, the tour and booking. ') + (remaining ? question(remaining) : '') };
    if (remaining && !/اعرض|show|اقترح|recommend/.test(n)) return { from: 'dar', text: question(remaining) };
    const rec = recommend(next);
    if (!rec.length) return { from: 'dar', text: t('لا توجد وحدة في بياناتنا التجريبية تطابق كل الشروط. جرّب رفع الميزانية أو تقليل عدد الغرف.', 'No unit in our sample data meets every condition. Try a higher budget or fewer bedrooms.'), actions: [{ label: t('ابدأ من جديد', 'Start again'), run: () => setPrefs({}) }] };
    return { from: 'dar', text: t(`وجدت ${rec.length} وحدات مناسبة من بياناتنا:`, `I found ${rec.length} matching units in our data:`), units: rec, actions: [
      { label: t('تصفية قائمة الوحدات', 'Filter the unit list'), run: () => { setUnitPreset(filterFrom(next)); go('units'); if (!embedded) onClose?.(); } },
      { label: t('أضف الأفضل للمقارنة', 'Add top picks to compare'), run: () => rec.slice(0, 2).forEach(u => !compare.includes(u.id) && toggleCompare(u.id)) },
      nav(t('حاسبة التمويل', 'Finance calculator'), 'finance?price=' + rec[0].price), nav(t('حجز معاينة', 'Book a viewing'), 'booking?unit=' + rec[0].id),
    ] };
  }
  function send(text: string) {
    const q = text.trim(); if (!q || busy) return;
    setMsgs(m => [...m, { from: 'me', text: q }]); setInput(''); setBusy(true); mood('think');
    timer.current = setTimeout(() => {
      const r = reply(q); setMsgs(m => [...m, r]); setBusy(false); mood('speak');
      const spoke = !muted && speak(r.text, lang);
      timer.current = setTimeout(() => mood('idle'), spoke ? Math.min(9000, r.text.length * 70) : 1400);
    }, 650);
  }
  function mic() {
    mood('listen');
    const ok = listen(lang, txt => send(txt), () => setState(s => { if (s === 'listen') robot.setState?.('idle'); return s === 'listen' ? 'idle' : s; }));
    if (!ok) { mood('idle'); setMsgs(m => [...m, { from: 'dar', text: t('التعرف على الصوت غير مدعوم في هذا المتصفح، يمكنك الكتابة.', 'Voice input isn’t supported in this browser; please type.') }]); }
  }
  const stateLabel = { idle: t('جاهز', 'Ready'), greet: t('يرحب بك', 'Greeting'), think: t('يفكر…', 'Thinking…'), listen: t('يستمع…', 'Listening…'), speak: t('يتحدث', 'Speaking') }[state];
  return <div className={'ab-dar' + (embedded ? ' embedded' : '')}>
    <div className="ab-dar-head">
      <div className="ab-dar-robot"><ThreeStage build={build} label={t('الروبوت دار', 'DAR robot')} fallback={<div className="ab-dar-fallback">◫</div>} /></div>
      <div><b>{t('دار', 'DAR')}</b><small>{t('المستشار العقاري الذكي', 'Intelligent real-estate concierge')}</small><span className={'ab-dar-state ' + state}>{stateLabel}</span></div>
      <div className="ab-dar-tools"><button onClick={() => { setMuted(m => !m); if (!muted) speechSynthesis?.cancel(); }} aria-pressed={!muted} aria-label={muted ? t('تشغيل الصوت', 'Unmute') : t('كتم الصوت', 'Mute')}>{muted ? <VolumeX size={17} /> : <Volume2 size={17} />}</button>
        {onClose && <button onClick={onClose} aria-label={t('إغلاق', 'Close')}><X size={18} /></button>}</div>
    </div>
    <div className="ab-dar-msgs" ref={list} aria-live="polite">
      {msgs.map((m, i) => <div key={i} className={'ab-msg ' + m.from}><p>{m.text}</p>
        {m.units && <div className="ab-msg-units">{m.units.map(u => <button key={u.id} onClick={() => { go('unit/' + u.id); if (!embedded) onClose?.(); }}><b>{l(u.name)}</b><small>{u.id} · {l(kindLabel[u.kind])} · {u.area} {t('م²', 'm²')} · {u.beds} {t('غرف', 'beds')}</small><em>{sar(u.price, lang)}</em></button>)}</div>}
        {m.actions && <div className="ab-msg-actions">{m.actions.map(a => <button key={a.label} onClick={a.run}>{a.label}</button>)}</div>}</div>)}
      {busy && <div className="ab-msg dar typing"><i /><i /><i /></div>}
    </div>
    <div className="ab-dar-quick">{[t('فيلا بميزانية 3 مليون', 'Villa, budget 3 million'), t('4 غرف مع مسبح', '4 bedrooms with a pool'), t('اعرض النتائج', 'Show results'), t('افتح حاسبة التمويل', 'Open finance'), t('ابدأ الجولة', 'Start the tour')].map(q => <button key={q} onClick={() => send(q)}>{q}</button>)}</div>
    <form className="ab-dar-form" onSubmit={e => { e.preventDefault(); send(input); }}>
      <input value={input} onChange={e => setInput(e.target.value)} placeholder={t('اكتب سؤالك لدار…', 'Ask DAR…')} aria-label={t('رسالتك', 'Your message')} maxLength={300} />
      <button type="button" onClick={mic} aria-label={t('تحدث بالصوت', 'Speak')}><Mic size={17} /></button>
      <button type="submit" aria-label={t('إرسال', 'Send')} disabled={busy}><Send size={17} /></button>
    </form>
    <small className="ab-dar-note">{t('مساعد محلي بقاعدة معرفة مرتبطة بالبيانات التجريبية — لا يخترع عقارات أو أسعارًا ولا يرسل بيانات.', 'A local assistant over the sample data — it never invents properties or prices and sends nothing.')}</small>
  </div>;
}

// ── 12. Contact — DAR concierge page ───────────────────────────────────────
export function ContactPage() {
  const { t } = useAbaad();
  return <section className="ab-section ab-page ab-contact">
    <div><span className="ab-kicker">{t('تواصل معنا', 'CONTACT')}</span><h1>{t('دار في خدمتك', 'DAR at your service')}</h1>
      <p className="ab-lead">{t('أخبر دار بميزانيتك ونوع العقار وعدد الغرف والمساحة والمرافق والهدف من الشراء، وسيقترح الوحدات المناسبة ويفتح لك الصفحات والأدوات مباشرة.', 'Tell DAR your budget, property type, bedrooms, area, amenities and goal; it suggests matching units and opens pages and tools for you.')}</p>
      <dl className="ab-review"><dt>{t('مركز المبيعات', 'Sales centre')}</dt><dd>{t('عنوان افتراضي — الرياض', 'Fictional address — Riyadh')}</dd><dt>{t('ساعات العمل', 'Hours')}</dt><dd>{t('السبت–الخميس 9:00–21:00', 'Sat–Thu 9:00–21:00')}</dd><dt>{t('ملاحظة', 'Note')}</dt><dd>{t('بيانات تواصل توضيحية غير حقيقية.', 'Illustrative, non-real contact details.')}</dd></dl>
    </div>
    <DarPanel embedded />
  </section>;
}
