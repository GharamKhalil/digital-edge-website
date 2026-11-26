'use client';
import { useEffect, useMemo, useState } from 'react';
import { CalendarCheck, Camera, Check, Download, Eye, Paperclip, Pencil, RotateCcw, Save, Trash2, Undo2, X } from 'lucide-react';
import { ThreeStage } from '../../features/portfolio/three/ThreeStage';
import { demoId, downloadFile, num, sar, useDemoState } from '../../features/portfolio/demoKit';
import { useAbaad, type Booking } from './ctx';
import { kindLabel, projectById, projects, statusColor, statusLabel, unitById, units, type Unit } from './data';
import { studioScene, type Design, type StudioHandle } from './scenes';

// ── 8. Interior design studio ──────────────────────────────────────────────
const DEFAULT: Design = { room: 'living', wall: '#EEE7DA', floorType: 'wood', floorColor: '#C8B69E', marble: '#EDEAE4', wood: '#9B6E46', furniture: '#8C7B66', sofa: 'modular', curtains: '#D9CFC0', lighting: 'pendant', rug: '#A78A60', decor: true };
const STYLES: Record<string, [string, string, Partial<Design>]> = {
  modern: ['فخامة عصرية', 'Modern Luxury', { wall: '#E4E1DC', floorType: 'marble', marble: '#F1EFEA', furniture: '#2F3437', sofa: 'modular', curtains: '#BFB8AE', lighting: 'cove', rug: '#7A7069', wood: '#3B2E26', decor: true }],
  scandi: ['اسكندنافي', 'Scandinavian', { wall: '#F6F4EF', floorType: 'wood', wood: '#D7B98E', furniture: '#B9C2B4', sofa: 'classic', curtains: '#FFFFFF', lighting: 'pendant', rug: '#E7E1D6', decor: true }],
  saudi: ['سعودي معاصر', 'Saudi Contemporary', { wall: '#E9DCC6', floorType: 'stone', floorColor: '#C8B69E', furniture: '#7A2E3A', sofa: 'floor', curtains: '#C9A46C', lighting: 'chandelier', rug: '#8C3B2E', wood: '#6E4A2E', decor: true }],
};
const SW = { wall: ['#EEE7DA', '#F6F4EF', '#E4E1DC', '#E9DCC6', '#D8DDD5', '#35433D'], marble: ['#EDEAE4', '#F1EFEA', '#D9D2C7', '#2B2B2B'], wood: ['#9B6E46', '#D7B98E', '#6E4A2E', '#3B2E26'], floorColor: ['#C8B69E', '#B8B2A6', '#8E8478'], furniture: ['#8C7B66', '#2F3437', '#B9C2B4', '#7A2E3A', '#35433D', '#E2D8C6'], curtains: ['#D9CFC0', '#FFFFFF', '#BFB8AE', '#C9A46C', '#35433D'], rug: ['#A78A60', '#7A7069', '#E7E1D6', '#8C3B2E', '#35433D'] };

export function StudioPage() {
  const { t, go, setDesign, slug, notify } = useAbaad();
  const [h] = useState<StudioHandle>({});
  const [saved, setSaved] = useDemoState<Design | null>(slug, 'studio', null);
  const [d, setD] = useState<Design>(saved || DEFAULT);
  const [history, setHistory] = useState<Design[]>([]);
  const [before, setBefore] = useState(false);
  const build = useMemo(() => studioScene(h), [h]);
  useEffect(() => { const id = requestAnimationFrame(() => h.apply?.(before ? { ...DEFAULT, room: d.room } : d)); return () => cancelAnimationFrame(id); }, [d, before, h]);
  const change = (patch: Partial<Design>) => { setHistory(x => [...x.slice(-30), d]); setD(v => ({ ...v, ...patch })); setBefore(false); };
  const sw = (k: keyof typeof SW) => <div className="ab-swatches">{SW[k].map(c => <button key={c} aria-label={c} aria-pressed={d[k] === c} className={d[k] === c ? 'on' : ''} style={{ background: c }} onClick={() => change({ [k]: c } as Partial<Design>)} />)}</div>;
  return <section className="ab-section ab-page">
    <div className="ab-head"><span className="ab-kicker">{t('استوديو التصميم الداخلي', 'INTERIOR DESIGN STUDIO')}</span><h1>{t('صمّم منزلك', 'Design your home')}</h1></div>
    <div className="ab-seg wrap" role="group" aria-label={t('نوع الغرفة', 'Room type')}>{([['living', 'غرفة المعيشة', 'Living room'], ['bedroom', 'غرفة النوم', 'Bedroom'], ['kitchen', 'المطبخ', 'Kitchen'], ['dining', 'غرفة الطعام', 'Dining room']] as const).map(([k, a, b]) => <button key={k} className={d.room === k ? 'on' : ''} onClick={() => change({ room: k })}>{t(a, b)}</button>)}</div>
    <div className="ab-master">
      <div className="ab-stage-box xl"><ThreeStage build={build} label={t('غرفة ثلاثية الأبعاد قابلة للتخصيص', 'Customisable 3D room')} />
        {before && <div className="ab-room-label">{t('قبل', 'Before')}</div>}
        <div className="ab-stage-tools">
          <button onClick={() => { const prev = history.at(-1); if (prev) { setD(prev); setHistory(x => x.slice(0, -1)); } }} disabled={!history.length} aria-label={t('تراجع', 'Undo')}><Undo2 size={15} /></button>
          <button onClick={() => { setHistory(x => [...x, d]); setD({ ...DEFAULT, room: d.room }); }} aria-label={t('إعادة الضبط', 'Reset')}><RotateCcw size={15} /></button>
          <button className={before ? 'on' : ''} aria-pressed={before} onClick={() => setBefore(b => !b)}><Eye size={15} />{t('قبل/بعد', 'Before/after')}</button>
        </div>
      </div>
      <aside className="ab-info-panel ab-studio-panel">
        <h3>{t('الأنماط الجاهزة', 'Style presets')}</h3>
        <div className="ab-toggles">{Object.entries(STYLES).map(([k, [a, b, s]]) => <button key={k} onClick={() => change(s)}>{t(a, b)}</button>)}</div>
        <h4>{t('لون الجدران', 'Wall colour')}</h4>{sw('wall')}
        <h4>{t('نوع الأرضية', 'Floor type')}</h4><div className="ab-toggles">{([['wood', 'خشب', 'Wood'], ['marble', 'رخام', 'Marble'], ['stone', 'حجر', 'Stone']] as const).map(([k, a, b]) => <button key={k} className={d.floorType === k ? 'on' : ''} onClick={() => change({ floorType: k })}>{t(a, b)}</button>)}</div>
        {d.floorType === 'stone' && <><h4>{t('لون الأرضية', 'Floor colour')}</h4>{sw('floorColor')}</>}
        <h4>{t('نوع الرخام', 'Marble')}</h4>{sw('marble')}
        <h4>{t('نوع الخشب', 'Wood')}</h4>{sw('wood')}
        <h4>{t('لون الأثاث', 'Furniture colour')}</h4>{sw('furniture')}
        <h4>{t('شكل الأريكة', 'Sofa shape')}</h4><div className="ab-toggles">{([['modular', 'زاوية', 'Modular'], ['classic', 'كلاسيكية', 'Classic'], ['floor', 'جلسة أرضية', 'Floor majlis']] as const).map(([k, a, b]) => <button key={k} className={d.sofa === k ? 'on' : ''} onClick={() => change({ sofa: k })}>{t(a, b)}</button>)}</div>
        <h4>{t('الستائر', 'Curtains')}</h4>{sw('curtains')}
        <h4>{t('الإضاءة', 'Lighting')}</h4><div className="ab-toggles">{([['pendant', 'معلقة', 'Pendants'], ['cove', 'مخفية', 'Cove'], ['chandelier', 'ثريا', 'Chandelier']] as const).map(([k, a, b]) => <button key={k} className={d.lighting === k ? 'on' : ''} onClick={() => change({ lighting: k })}>{t(a, b)}</button>)}</div>
        <h4>{t('السجاد', 'Rug')}</h4>{sw('rug')}
        <label className="ab-check"><input type="checkbox" checked={d.decor} onChange={e => change({ decor: e.target.checked })} />{t('عناصر الديكور', 'Decor pieces')}</label>
        <div className="ab-hero-actions">
          <button className="ab-btn small" onClick={() => { setSaved(d); notify(t('حُفظ التصميم في هذا المتصفح.', 'Design saved in this browser.')); }}><Save size={15} />{t('حفظ', 'Save')}</button>
          <button className="ab-btn small ghost dark" onClick={() => { const url = h.capture?.(); if (url) { const a = document.createElement('a'); a.href = url; a.download = 'abaad-design.png'; a.click(); } }}><Camera size={15} />{t('تنزيل لقطة', 'Download snapshot')}</button>
          <button className="ab-btn small gold" onClick={() => { setDesign(d); notify(t('أُرفق التصميم بطلب المعاينة.', 'Design attached to your viewing request.')); go('booking'); }}><Paperclip size={15} />{t('إرفاق بطلب المعاينة', 'Attach to viewing request')}</button>
        </div>
      </aside>
    </div>
  </section>;
}

// ── 9. Smart comparison ────────────────────────────────────────────────────
export function ComparePage() {
  const { t, l, lang, compare, setCompare, slug, notify } = useAbaad();
  const [diffOnly, setDiffOnly] = useState(false);
  const [prio, setPrio] = useState({ price: 3, area: 2, beds: 2, amenities: 1 });
  const [, setSavedCmp] = useDemoState<string[]>(slug, 'saved-compare', []);
  const list = compare.map(unitById).filter(Boolean) as Unit[];
  const rows: [string, (u: Unit) => string | number, ((u: Unit) => number)?][] = [
    [t('المشروع', 'Project'), u => l(projectById(u.project)!.name)], [t('النوع', 'Type'), u => l(kindLabel[u.kind])],
    [t('السعر', 'Price'), u => sar(u.price, lang), u => u.price], [t('المساحة الإجمالية', 'Built area'), u => u.area + ' ' + t('م²', 'm²'), u => u.area],
    [t('مساحة الأرض', 'Land area'), u => u.land ? u.land + ' ' + t('م²', 'm²') : '—'], [t('سعر المتر', 'Price per m²'), u => sar(u.price / u.area, lang), u => u.price / u.area],
    [t('غرف النوم', 'Bedrooms'), u => u.beds], [t('دورات المياه', 'Bathrooms'), u => u.baths], [t('الطوابق', 'Floors'), u => u.floors], [t('المواقف', 'Parking'), u => u.parking],
    [t('المرافق', 'Amenities'), u => [u.garden && t('حديقة', 'Garden'), u.pool && t('مسبح', 'Pool')].filter(Boolean).join('، ') || '—'],
    [t('التوفر', 'Availability'), u => l(statusLabel[u.status])],
  ];
  const shown = diffOnly ? rows.filter(([, f]) => new Set(list.map(u => String(f(u)))).size > 1) : rows;
  const max = (f: (u: Unit) => number) => Math.max(...list.map(f), 1);
  const score = (u: Unit) => {
    const minP = Math.min(...list.map(x => x.price)); const maxA = max(x => x.area); const maxB = max(x => x.beds);
    const parts = { price: minP / u.price, area: u.area / maxA, beds: u.beds / maxB, amenities: (Number(u.garden) + Number(u.pool)) / 2 };
    const total = (Object.keys(parts) as (keyof typeof parts)[]).reduce((s, k) => s + parts[k] * prio[k], 0) / Object.values(prio).reduce((a, b) => a + b, 0);
    return { total, parts };
  };
  const ranked = [...list].filter(u => u.status !== 'sold').sort((a, b) => score(b).total - score(a).total);
  const best = ranked[0];
  const addable = units.filter(u => !compare.includes(u.id));
  const csv = () => [[t('البند', 'Item'), ...list.map(u => u.id)], ...rows.map(([k, f]) => [k, ...list.map(u => String(f(u)))])].map(r => r.map(c => `"${c}"`).join(',')).join('\n');
  return <section className="ab-section ab-page">
    <div className="ab-head"><span className="ab-kicker">{t('المقارنة الذكية', 'SMART COMPARISON')}</span><h1>{t('قارن بين عقارين أو ثلاثة', 'Compare two or three homes')}</h1></div>
    <div className="ab-filters">
      <label>{t('أضف عقارًا', 'Add a property')}<select value="" onChange={e => { if (e.target.value) { if (compare.length >= 3) notify(t('الحد الأقصى ثلاث وحدات.', 'Maximum three units.')); else setCompare([...compare, e.target.value]); } }} disabled={compare.length >= 3}><option value="">{t('اختر وحدة…', 'Choose a unit…')}</option>{addable.map(u => <option key={u.id} value={u.id}>{u.id} — {l(u.name)}</option>)}</select></label>
      <label className="ab-check"><input type="checkbox" checked={diffOnly} onChange={e => setDiffOnly(e.target.checked)} />{t('إظهار الاختلافات فقط', 'Show differences only')}</label>
      <button className="ab-btn small" disabled={!list.length} onClick={() => { setSavedCmp(compare); notify(t('حُفظت المقارنة محليًا.', 'Comparison saved locally.')); }}><Save size={15} />{t('حفظ', 'Save')}</button>
      <button className="ab-btn small ghost dark" disabled={!list.length} onClick={() => downloadFile('abaad-comparison.csv', '﻿' + csv(), 'text/csv;charset=utf-8')}><Download size={15} />{t('تنزيل CSV', 'Download CSV')}</button>
    </div>
    {list.length < 2 ? <div className="ab-empty"><p>{t('أضف وحدتين على الأقل من القائمة أعلاه أو من صفحات الوحدات.', 'Add at least two units from the list above or from unit pages.')}</p>{list.length === 1 && <p><b>{l(list[0].name)}</b> {t('مضافة حاليًا.', 'is currently added.')}</p>}</div> : <>
      <div className="ab-table-wrap"><table className="ab-table ab-compare"><thead><tr><th />{list.map(u => <th key={u.id}><b>{l(u.name)}</b><br /><small>{u.id}</small><button className="ab-icon" onClick={() => setCompare(compare.filter(x => x !== u.id))} aria-label={t('حذف', 'Remove')}><X size={14} /></button></th>)}</tr></thead>
        <tbody>{shown.map(([k, f, n]) => { const vals = n ? list.map(n) : []; const lower = k === t('السعر', 'Price') || k === t('سعر المتر', 'Price per m²'); const hi = n ? (lower ? Math.min(...vals) : Math.max(...vals)) : null; return <tr key={k}><td>{k}</td>{list.map(u => <td key={u.id} className={n && n(u) === hi ? 'best' : ''}>{f(u)}</td>)}</tr>; })}</tbody></table></div>
      <div className="ab-charts">
        {([[t('السعر', 'Price'), (u: Unit) => u.price, (v: number) => sar(v, lang)], [t('المساحة', 'Area'), (u: Unit) => u.area, (v: number) => num(v, lang) + ' ' + t('م²', 'm²')], [t('سعر المتر', 'Price / m²'), (u: Unit) => u.price / u.area, (v: number) => sar(v, lang)]] as const).map(([k, f, fmt]) => <div key={k} className="ab-chart"><h4>{k}</h4>{list.map((u, i) => <div key={u.id} className="ab-bar"><span>{u.id}</span><i style={{ width: (f(u) / max(f) * 100) + '%', background: ['#35433D', '#A78A60', '#C8B69E'][i] }} /><b>{fmt(f(u))}</b></div>)}</div>)}
      </div>
      <div className="ab-recommend">
        <h3>{t('توصية حسب أولوياتك', 'Recommendation by your priorities')}</h3>
        <div className="ab-filters">{(Object.keys(prio) as (keyof typeof prio)[]).map(k => <label key={k}>{({ price: t('السعر', 'Price'), area: t('المساحة', 'Area'), beds: t('عدد الغرف', 'Bedrooms'), amenities: t('المرافق', 'Amenities') })[k]}: {prio[k]}<input type="range" min={0} max={5} value={prio[k]} onChange={e => setPrio(p => ({ ...p, [k]: +e.target.value }))} /></label>)}</div>
        {best ? <><p className="ab-lead"><Check size={18} /> {t('الأنسب لأولوياتك: ', 'Best match for your priorities: ')}<b>{l(best.name)}</b> ({Math.round(score(best).total * 100)}%)</p>
          <p className="ab-muted">{t('السبب: ', 'Why: ')}{(() => { const leads = (['price', 'area', 'beds', 'amenities'] as const).filter(k => prio[k] > 0 && ranked.every(u => score(best).parts[k] >= score(u).parts[k])); return leads.length ? leads.map(k => ({ price: t('الأقل سعرًا بين الخيارات المتاحة', 'it is the lowest-priced available option'), area: t('الأكبر مساحة', 'it has the largest area'), beds: t('الأكثر غرفًا', 'it has the most bedrooms'), amenities: t('الأغنى بالمرافق الخاصة', 'it has the most private amenities') })[k]).join(t(' و', ' and ')) : t('يحقق أفضل توازن بين أولوياتك دون أن يتصدر معيارًا واحدًا', 'it gives the best balance across your priorities without leading any single one'); })()}. {t('الوحدات غير المتاحة مستبعدة.', 'Unavailable units are excluded.')}</p></> : <p>{t('كل الوحدات المختارة غير متاحة.', 'All selected units are unavailable.')}</p>}
        <p className="ab-disclaimer">{t('توصية حسابية مبنية على البيانات التجريبية وأولوياتك فقط، وليست تقييمًا عقاريًا مهنيًا.', 'A calculated suggestion from sample data and your priorities only — not a professional property valuation.')}</p>
      </div>
    </>}
  </section>;
}

// ── 10. Mortgage calculator ───────────────────────────────────────────────
export function monthlyPayment(principal: number, annualRate: number, years: number) {
  const n = Math.round(years * 12); if (n <= 0 || principal <= 0) return 0;
  const r = annualRate / 100 / 12; if (r === 0) return principal / n;
  return principal * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
}
type Scenario = { name: string; price: number; downPct: number; years: number; rate: number };
export function FinancePage() {
  const { t, lang, query, slug } = useAbaad();
  const qp = Number(query.get('price')) || 2_500_000;
  const [price, setPrice] = useState(qp); const [downPct, setDownPct] = useState(10); const [years, setYears] = useState(25); const [rate, setRate] = useState(5);
  const [income, setIncome] = useState(''); const [debts, setDebts] = useState('');
  const [scen, setScen] = useDemoState<Scenario[]>(slug, 'scenarios', []);
  const down = price * downPct / 100, loan = Math.max(0, price - down), m = monthlyPayment(loan, rate, years), total = m * years * 12, cost = total - loan;
  const dti = Number(income) > 0 ? (m + (Number(debts) || 0)) / Number(income) * 100 : null;
  const pieDeg = total + down > 0 ? [down, loan, cost].map(v => v / (down + loan + cost) * 360) : [0, 0, 0];
  const balances = useMemo(() => { const out: number[] = []; let b = loan; const r = rate / 100 / 12; for (let y = 0; y <= years; y++) { out.push(b); for (let k = 0; k < 12; k++) { b = Math.max(0, b * (1 + r) - m); } } return out; }, [loan, rate, years, m]);
  const pts = balances.map((b, i) => `${(i / Math.max(1, years)) * 300},${120 - (b / Math.max(1, loan)) * 110}`).join(' ');
  const arc = (start: number, deg: number) => { const r = 60, cx = 70, cy = 70; const a0 = (start - 90) * Math.PI / 180, a1 = (start + deg - 90) * Math.PI / 180; const large = deg > 180 ? 1 : 0; return deg >= 359.9 ? `M${cx},${cy - r} A${r},${r} 0 1 1 ${cx - .01},${cy - r} Z` : `M${cx},${cy} L${cx + r * Math.cos(a0)},${cy + r * Math.sin(a0)} A${r},${r} 0 ${large} 1 ${cx + r * Math.cos(a1)},${cy + r * Math.sin(a1)} Z`; };
  const field = (label: string, v: number, set: (n: number) => void, min: number, max: number, step: number, fmt: string) => <label>{label}<div className="ab-field-pair"><input type="range" min={min} max={max} step={step} value={v} onChange={e => set(+e.target.value)} /><input type="number" min={min} max={max} step={step} value={v} onChange={e => set(Math.min(max, Math.max(min, +e.target.value || 0)))} aria-label={label} /></div><small>{fmt}</small></label>;
  return <section className="ab-section ab-page">
    <div className="ab-head"><span className="ab-kicker">{t('حاسبة التمويل التقديرية', 'MORTGAGE ESTIMATOR')}</span><h1>{t('التمويل العقاري', 'Home finance')}</h1></div>
    <div className="ab-master">
      <div className="ab-info-panel ab-finance-in">
        {field(t('سعر العقار', 'Property price'), price, setPrice, 300000, 6000000, 10000, sar(price, lang))}
        {field(t('الدفعة الأولى (%)', 'Down payment (%)'), downPct, setDownPct, 0, 90, 1, sar(down, lang))}
        {field(t('مدة التمويل (سنوات)', 'Term (years)'), years, setYears, 1, 30, 1, num(years * 12, lang) + ' ' + t('شهرًا', 'months'))}
        {field(t('معدل التمويل السنوي الافتراضي (%)', 'Assumed annual rate (%)'), rate, setRate, 0, 12, .1, rate === 0 ? t('معدل صفري: أقساط متساوية بلا تكلفة', 'Zero rate: equal instalments, no cost') : '')}
        <label>{t('الدخل الشهري (اختياري)', 'Monthly income (optional)')}<input type="number" min={0} value={income} onChange={e => setIncome(e.target.value)} /></label>
        <label>{t('الالتزامات الشهرية (اختياري)', 'Monthly obligations (optional)')}<input type="number" min={0} value={debts} onChange={e => setDebts(e.target.value)} /></label>
      </div>
      <div className="ab-finance-out">
        <div className="ab-numbers"><div className="ab-stat big"><small>{t('القسط الشهري التقديري', 'Estimated monthly payment')}</small><b>{sar(m, lang)}</b></div>
          <div className="ab-stat"><small>{t('الدفعة الأولى', 'Down payment')}</small><b>{sar(down, lang)}</b></div><div className="ab-stat"><small>{t('مبلغ التمويل', 'Loan amount')}</small><b>{sar(loan, lang)}</b></div>
          <div className="ab-stat"><small>{t('إجمالي الأقساط', 'Total instalments')}</small><b>{sar(total, lang)}</b></div><div className="ab-stat"><small>{t('التكلفة التمويلية', 'Finance cost')}</small><b>{sar(cost, lang)}</b></div>
          {dti !== null && <div className="ab-stat"><small>{t('نسبة الالتزامات من الدخل', 'Obligations / income')}</small><b style={{ color: dti > 55 ? '#B63030' : '#3E9B5F' }}>{dti.toFixed(0)}%</b></div>}</div>
        <div className="ab-charts">
          <div className="ab-chart"><h4>{t('توزيع التكلفة', 'Cost breakdown')}</h4><svg viewBox="0 0 140 140" className="ab-pie" role="img" aria-label={t('رسم دائري لتوزيع التكلفة', 'Cost pie chart')}>{(() => { let s = 0; return pieDeg.map((deg, i) => { const path = deg > 0 ? <path key={i} d={arc(s, deg)} fill={['#A78A60', '#35433D', '#C8B69E'][i]} /> : null; s += deg; return path; }); })()}</svg>
            <div className="ab-legend static">{[[t('الدفعة الأولى', 'Down payment'), '#A78A60'], [t('أصل التمويل', 'Principal'), '#35433D'], [t('التكلفة التمويلية', 'Finance cost'), '#C8B69E']].map(([k, c]) => <span key={k}><i style={{ background: c }} />{k}</span>)}</div></div>
          <div className="ab-chart"><h4>{t('الرصيد المتبقي عبر السنوات', 'Remaining balance over time')}</h4><svg viewBox="-4 0 308 130" className="ab-line" role="img" aria-label={t('رسم زمني للرصيد', 'Balance timeline')}><polyline points={pts} fill="none" stroke="#35433D" strokeWidth="2.2" /><line x1="0" y1="120" x2="300" y2="120" stroke="#C8B69E" /><text x="0" y="129" fontSize="8">0</text><text x="292" y="129" fontSize="8">{years}</text></svg></div>
        </div>
        <div className="ab-hero-actions"><button className="ab-btn small" disabled={scen.length >= 3} onClick={() => setScen(s => [...s, { name: t('سيناريو ', 'Scenario ') + (s.length + 1), price, downPct, years, rate }])}><Save size={15} />{t('حفظ كسيناريو', 'Save as scenario')} ({scen.length}/3)</button></div>
        {scen.length > 0 && <div className="ab-table-wrap"><table className="ab-table"><thead><tr><th /><th>{t('السعر', 'Price')}</th><th>{t('الدفعة', 'Down')}</th><th>{t('المدة', 'Term')}</th><th>{t('المعدل', 'Rate')}</th><th>{t('القسط', 'Monthly')}</th><th>{t('التكلفة', 'Cost')}</th><th /></tr></thead>
          <tbody>{scen.map((s, i) => { const L = s.price * (1 - s.downPct / 100); const M = monthlyPayment(L, s.rate, s.years); return <tr key={i}><td>{s.name}</td><td>{sar(s.price, lang)}</td><td>{s.downPct}%</td><td>{s.years}</td><td>{s.rate}%</td><td><b>{sar(M, lang)}</b></td><td>{sar(M * s.years * 12 - L, lang)}</td><td><button className="ab-icon" onClick={() => setScen(x => x.filter((_, k) => k !== i))} aria-label={t('حذف', 'Delete')}><Trash2 size={14} /></button></td></tr>; })}</tbody></table></div>}
        <p className="ab-disclaimer">{t('النتائج تقديرية لأغراض العرض فقط باستخدام معادلة الأقساط المتساوية، وليست موافقة تمويلية أو عرضًا ملزمًا. لا تُعرض أسعار أو عروض بنوك حقيقية.', 'Illustrative estimates using the standard amortisation formula — not a finance approval or binding offer. No real bank rates or offers are shown.')}</p>
      </div>
    </div>
  </section>;
}

// ── 11. Viewing booking ────────────────────────────────────────────────────
const SLOTS = ['09:00', '10:30', '12:00', '15:00', '16:30', '18:00', '19:30'];
const pad = (n: number) => String(n).padStart(2, '0');
const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
function ics(b: Booking, title: string) {
  const [y, mo, da] = b.date.split('-').map(Number); const [hh, mm] = b.time.split(':').map(Number);
  const s = `${y}${pad(mo)}${pad(da)}T${pad(hh)}${pad(mm)}00`; const e = `${y}${pad(mo)}${pad(da)}T${pad(hh + 1)}${pad(mm)}00`;
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Abaad Demo//EN', 'BEGIN:VEVENT', `UID:${b.id}@abaad.demo`, `DTSTAMP:${s}`, `DTSTART:${s}`, `DTEND:${e}`, `SUMMARY:${title}`, `DESCRIPTION:Demo booking ${b.id} - sample data only`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
}
export function BookingPage() {
  const { t, l, lang, query, bookings, setBookings, design, setDesign, notify } = useAbaad();
  const preUnit = query.get('unit') && unitById(query.get('unit')!) ? unitById(query.get('unit')!)! : null;
  const empty = { id: '', project: preUnit?.project || '', unit: preUnit?.id || '', type: 'site' as Booking['type'], date: '', time: '', name: '', phone: '', email: '', notes: '' };
  const [step, setStep] = useState(preUnit ? 2 : 0);
  const [f, setF] = useState(empty);
  const [err, setErr] = useState('');
  const [done, setDone] = useState<Booking | null>(null);
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const now = new Date(); const nowHM = `${pad(now.getHours())}:${pad(now.getMinutes())}`; const today = new Date(now); today.setHours(0, 0, 0, 0);
  const set = (k: keyof typeof f, v: string) => { setF(x => ({ ...x, [k]: v })); setErr(''); };
  const steps = [t('المشروع', 'Project'), t('الوحدة', 'Unit'), t('نوع المعاينة', 'Viewing type'), t('الموعد', 'Date & time'), t('بيانات التواصل', 'Contact'), t('المراجعة', 'Review')];
  const taken = new Set(bookings.filter(b => b.status === 'confirmed' && b.id !== f.id).map(b => b.date + b.time));
  const next = () => {
    const checks = [() => f.project, () => f.unit, () => f.type, () => f.date && f.time, () => f.name.trim().length >= 2 && /^[0-9+\s]{8,15}$/.test(f.phone) && (!f.email || /^\S+@\S+\.\S+$/.test(f.email))];
    const msgs = [t('اختر مشروعًا.', 'Choose a project.'), t('اختر وحدة.', 'Choose a unit.'), t('اختر نوع المعاينة.', 'Choose a viewing type.'), t('اختر التاريخ والوقت.', 'Choose a date and time.'), t('أدخل اسمًا ورقم جوال تجريبيًا صالحًا (8–15 رقمًا) وبريدًا صحيحًا إن وُجد.', 'Enter a name and a valid sample phone (8–15 digits), and a valid email if provided.')];
    if (step < 5 && !checks[step]()) { setErr(msgs[step]); return; }
    setStep(s => s + 1);
  };
  const confirm = () => {
    const b: Booking = { ...f, id: f.id || demoId('ABD'), design, created: new Date().toISOString(), status: 'confirmed' };
    setBookings(list => [b, ...list.filter(x => x.id !== b.id)]); setDone(b); setDesign(null);
  };
  const u = unitById(f.unit); const p = projectById(f.project);
  const typeName = (k: Booking['type']) => ({ site: t('زيارة ميدانية', 'Site visit'), virtual: t('معاينة افتراضية', 'Virtual viewing'), consult: t('استشارة عقارية', 'Property consultation') })[k];
  if (done) {
    const du = unitById(done.unit)!; const dp = projectById(done.project)!;
    return <section className="ab-section ab-page"><div className="ab-ticket">
      <div className="ab-ticket-head"><span className="ab-kicker">{t('تأكيد الحجز التجريبي', 'DEMO BOOKING CONFIRMED')}</span><h2>{done.id}</h2></div>
      <dl><dt>{t('المشروع', 'Project')}</dt><dd>{l(dp.name)}</dd><dt>{t('الوحدة', 'Unit')}</dt><dd>{du.id} — {l(du.name)}</dd><dt>{t('النوع', 'Type')}</dt><dd>{typeName(done.type)}</dd><dt>{t('الموعد', 'When')}</dt><dd>{done.date} · {done.time}</dd><dt>{t('الاسم', 'Name')}</dt><dd>{done.name}</dd>{done.design && <><dt>{t('التصميم المرفق', 'Attached design')}</dt><dd>{done.design.room} · {done.design.floorType} · {done.design.sofa}</dd></>}</dl>
      <p className="ab-disclaimer">{t('حجز تجريبي محفوظ في متصفحك فقط. لم تُرسل أي رسالة أو بيانات إلى أي جهة.', 'A demo booking stored only in your browser. No message or data was sent anywhere.')}</p>
      <div className="ab-hero-actions">
        <button className="ab-btn small" onClick={() => downloadFile(done.id + '.ics', ics(done, `${dp.name.en} viewing — ${du.id}`), 'text/calendar')}><CalendarCheck size={15} />{t('تنزيل الموعد ICS', 'Download ICS')}</button>
        <button className="ab-btn small ghost dark" onClick={() => { setF({ ...done, notes: done.notes }); setDone(null); setStep(3); }}><Pencil size={15} />{t('تعديل الحجز', 'Edit booking')}</button>
        <button className="ab-btn small ghost dark" onClick={() => { setBookings(list => list.map(x => x.id === done.id ? { ...x, status: 'cancelled' } : x)); setDone(null); setF(empty); setStep(0); notify(t('أُلغي الحجز.', 'Booking cancelled.')); }}><X size={15} />{t('إلغاء الحجز', 'Cancel booking')}</button>
        <button className="ab-btn small ghost dark" onClick={() => { setDone(null); setF(empty); setStep(0); }}>{t('حجز جديد', 'New booking')}</button>
      </div></div></section>;
  }
  const days: (Date | null)[] = []; const first = month.getDay(); for (let i = 0; i < first; i++) days.push(null); const dim = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate(); for (let d = 1; d <= dim; d++) days.push(new Date(month.getFullYear(), month.getMonth(), d));
  return <section className="ab-section ab-page">
    <div className="ab-head"><span className="ab-kicker">{t('حجز المعاينة', 'BOOK A VIEWING')}</span><h1>{t('ست خطوات قصيرة', 'Six short steps')}</h1></div>
    <ol className="ab-steps">{steps.map((s, i) => <li key={s} className={i === step ? 'on' : i < step ? 'done' : ''}><button disabled={i > step} onClick={() => setStep(i)}><i>{i < step ? <Check size={13} /> : i + 1}</i>{s}</button></li>)}</ol>
    <div className="ab-step-body">
      {step === 0 && <div className="ab-choice-grid">{projects.map(x => <button key={x.id} className={f.project === x.id ? 'on' : ''} onClick={() => { set('project', x.id); setF(v => ({ ...v, project: x.id, unit: '' })); }}><b>{l(x.name)}</b><small>{l(x.city)} · {l(x.status)}</small></button>)}</div>}
      {step === 1 && <div className="ab-choice-grid">{units.filter(x => x.project === f.project).map(x => <button key={x.id} disabled={x.status === 'sold'} className={f.unit === x.id ? 'on' : ''} onClick={() => set('unit', x.id)}><b>{x.id}</b><small>{l(x.name)} · {sar(x.price, lang)}</small><span className="ab-dot" style={{ background: statusColor[x.status] }}>{l(statusLabel[x.status])}</span></button>)}</div>}
      {step === 2 && <div className="ab-choice-grid">{(['site', 'virtual', 'consult'] as const).map(k => <button key={k} className={f.type === k ? 'on' : ''} onClick={() => set('type', k)}><b>{typeName(k)}</b><small>{({ site: t('في موقع المشروع مع مستشار', 'On site with an advisor'), virtual: t('جلسة مرئية مع جولة ثلاثية الأبعاد', 'Video session with a 3D tour'), consult: t('مناقشة التمويل والخيارات', 'Discuss finance and options') })[k]}</small></button>)}</div>}
      {step === 3 && <div className="ab-calendar-wrap"><div className="ab-calendar">
        <div className="ab-cal-head"><button onClick={() => setMonth(m => new Date(m.getFullYear(), m.getMonth() - 1, 1))} disabled={month <= new Date(today.getFullYear(), today.getMonth(), 1)} aria-label={t('الشهر السابق', 'Previous month')}>‹</button><b>{month.toLocaleDateString(lang === 'ar' ? 'ar-SA-u-ca-gregory' : 'en-US', { month: 'long', year: 'numeric' })}</b><button onClick={() => setMonth(m => new Date(m.getFullYear(), m.getMonth() + 1, 1))} aria-label={t('الشهر التالي', 'Next month')}>›</button></div>
        <div className="ab-cal-grid">{(lang === 'ar' ? ['أحد', 'إثن', 'ثلا', 'أرب', 'خمي', 'جمع', 'سبت'] : ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']).map(d => <span key={d} className="dow">{d}</span>)}
          {days.map((d, i) => d ? <button key={i} disabled={d < today || d.getDay() === 5} className={f.date === ymd(d) ? 'on' : ''} onClick={() => setF(v => ({ ...v, date: ymd(d), time: '' }))}>{d.getDate()}</button> : <span key={i} />)}</div></div>
        <div className="ab-slots">{f.date ? SLOTS.map(s => <button key={s} disabled={taken.has(f.date + s) || (f.date === ymd(today) && s <= nowHM)} className={f.time === s ? 'on' : ''} onClick={() => set('time', s)}>{s}</button>) : <p className="ab-muted">{t('اختر يومًا (الجمعة مغلق).', 'Pick a day (Fridays closed).')}</p>}</div></div>}
      {step === 4 && <div className="ab-form"><label>{t('الاسم', 'Name')}<input value={f.name} onChange={e => set('name', e.target.value)} autoComplete="off" /></label><label>{t('رقم الجوال (تجريبي)', 'Mobile (sample)')}<input value={f.phone} onChange={e => set('phone', e.target.value)} inputMode="tel" placeholder="05xxxxxxxx" autoComplete="off" /></label><label>{t('البريد (اختياري)', 'Email (optional)')}<input value={f.email} onChange={e => set('email', e.target.value)} type="email" autoComplete="off" /></label><label className="full">{t('ملاحظات', 'Notes')}<textarea value={f.notes} onChange={e => set('notes', e.target.value)} maxLength={400} /></label>
        {design && <p className="ab-attach"><Paperclip size={15} />{t('التصميم المرفق من الاستوديو: ', 'Attached studio design: ')}{design.room} · {design.floorType}<button className="ab-icon" onClick={() => setDesign(null)} aria-label={t('إزالة', 'Remove')}><X size={13} /></button></p>}
        <p className="ab-disclaimer full">{t('لا تُدخل بيانات حقيقية؛ هذه تجربة ولا تُرسل البيانات لأي جهة.', 'Please don’t enter real data; this is a demo and nothing is sent.')}</p></div>}
      {step === 5 && <dl className="ab-review"><dt>{t('المشروع', 'Project')}</dt><dd>{p && l(p.name)}</dd><dt>{t('الوحدة', 'Unit')}</dt><dd>{u && `${u.id} — ${l(u.name)}`}</dd><dt>{t('النوع', 'Type')}</dt><dd>{typeName(f.type)}</dd><dt>{t('الموعد', 'When')}</dt><dd>{f.date} · {f.time}</dd><dt>{t('التواصل', 'Contact')}</dt><dd>{f.name} · {f.phone}{f.email && ' · ' + f.email}</dd>{design && <><dt>{t('تصميم مرفق', 'Design')}</dt><dd>{design.room}</dd></>}</dl>}
      {err && <p className="ab-error" role="alert">{err}</p>}
      <div className="ab-hero-actions">{step > 0 && <button className="ab-btn ghost dark" onClick={() => setStep(s => s - 1)}>{t('السابق', 'Back')}</button>}{step < 5 ? <button className="ab-btn" onClick={next}>{t('التالي', 'Next')}</button> : <button className="ab-btn gold" onClick={confirm}><Check size={16} />{t('تأكيد الحجز', 'Confirm booking')}</button>}</div>
    </div>
    {bookings.length > 0 && <div className="ab-section-inner"><h3>{t('حجوزاتي التجريبية', 'My demo bookings')}</h3><div className="ab-table-wrap"><table className="ab-table"><tbody>{bookings.map(b => <tr key={b.id} className={b.status}><td><b>{b.id}</b></td><td>{b.unit}</td><td>{b.date} {b.time}</td><td>{b.status === 'confirmed' ? t('مؤكد', 'Confirmed') : t('ملغى', 'Cancelled')}</td><td>{b.status === 'confirmed' && <button className="ab-btn small ghost dark" onClick={() => setDone(b)}>{t('عرض', 'View')}</button>}</td></tr>)}</tbody></table></div></div>}
  </section>;
}
