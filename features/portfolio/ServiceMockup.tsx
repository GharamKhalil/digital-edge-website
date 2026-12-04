import {Activity, Bell, Box, CalendarDays, Check, CircleUserRound, Clock3, Heart, LayoutGrid, MessageCircle, MoreHorizontal, Package, Search, ShoppingBag, Sparkles, TrendingUp} from 'lucide-react';
import type {ServiceId} from '../../content/catalog/services';
import './ServiceMockup.css';

// واجهات توضيحية للخدمات، وليست أعمال عملاء أو نتائج فعلية.
const labels: Record<Exclude<ServiceId, 'websites'>, {ar:string[]; en:string[]}> = {
  'mobile-apps': {ar:['حجوزاتي','مساحتي','يومي'], en:['My bookings','My space','My day']},
  ecommerce: {ar:['متجر العناية','متجر المنزل','متجر المختارات'], en:['Care collection','The home store','Curated goods']},
  'business-systems': {ar:['نظرة عامة','متابعة العمليات','تقارير الفريق'], en:['Overview','Operations','Team reports']},
  'automation-ai': {ar:['المساعد الذكي','سير العمل','تحليل البيانات'], en:['Smart assistant','Workflow','Data insights']},
  design: {ar:['تصميم الواجهة','الهوية البصرية','نظام التصميم'], en:['Interface design','Brand identity','Design system']},
  'social-media': {ar:['منشور إبداعي','خطة الحملة','تحليل الأداء'], en:['Creative post','Campaign plan','Performance']},
  'store-operations': {ar:['إدارة المنتجات','متابعة الطلبات','المخزون والمبيعات'], en:['Products','Orders','Stock & sales']},
};

export function ServiceMockup({service, index, lang}: {service: ServiceId; index:number; lang:'ar'|'en'}) {
  if (service === 'websites') return null;
  const title = labels[service][lang][index];
  const ar = lang === 'ar';
  const dashboard = service === 'business-systems' || service === 'store-operations';
  return <div className={`service-mockup tone-${index} mock-${service}`} aria-hidden="true">
    <span className="mock-number">{String(index + 1).padStart(2, '0')}</span>
    <div className={'mock-device' + (service === 'mobile-apps' ? ' mock-phone' : '')}>
      {service === 'mobile-apps' ? <div className="mock-notch"/> : <div className="mock-browser"><i/><i/><i/><span/></div>}
      <div className="mock-nav"><span className="mock-brand"><Sparkles size={10}/></span><b>{title}</b><Search size={10}/><MoreHorizontal size={12}/></div>
      {service === 'mobile-apps' && <div className="mock-mobile-body">
        <div className="mock-mobile-welcome"><small>{ar?'مرحبًا بك':'WELCOME BACK'}</small><strong>{index===0?(ar?'خطط لوقتك':'Plan your time'):index===1?(ar?'مساحة لك':'Made for you'):(ar?'ابدأ يومك':'Make today yours')}</strong><span>{ar?'كل ما تحتاجه في مكان واحد':'Everything in one place'}</span></div>
        <div className="mock-mobile-feature">{index===0?<CalendarDays/>:index===1?<Heart/>:<Activity/>}<div><b>{ar?'اكتشف المزيد':'Discover more'}</b><small>{ar?'تجربة سهلة وواضحة':'Simple and personal'}</small></div></div>
        <div className="mock-mobile-list"><div><Clock3/><span>{ar?'القادم':'Coming up'}</span><b>09:30</b></div><div><Check/><span>{ar?'الأنشطة':'Your activity'}</span><b>03</b></div></div>
        <div className="mock-tabbar"><LayoutGrid/><Search/><Heart/><CircleUserRound/></div>
      </div>}
      {service === 'ecommerce' && <div className="mock-store"><div className="mock-store-hero"><small>{ar?'مجموعة مختارة':'CURATED COLLECTION'}</small><strong>{ar?'تفاصيل تصنع الفرق':'The little things matter'}</strong><span>{ar?'اكتشف المجموعة':'Explore collection'} ↗</span><div className="mock-product-art"><i/><i/></div></div><div className="mock-store-products">{[0,1,2].map(i=><div key={i}><div className={'mock-product product-'+i}><ShoppingBag/></div><b>{ar?'منتج مختار':'Selected item'} 0{i+1}</b><small>{ar?'عرض تجريبي':'Sample item'}</small></div>)}</div></div>}
      {dashboard && <div className="mock-dashboard"><aside><LayoutGrid/><Package/><TrendingUp/><CalendarDays/></aside><div className="mock-dashboard-main"><div className="mock-dash-title"><b>{title}</b><span>{ar?'عرض تجريبي':'SAMPLE VIEW'}</span></div><div className="mock-kpis">{[0,1,2].map(i=><div key={i}><small>{(ar?['الملخص','الحالة','المتابعة']:['Summary','Status','Activity'])[i]}</small><b>{['24','08','12'][i]}</b><i/></div>)}</div><div className="mock-chart"><div><b>{ar?'نظرة عامة':'Overview'}</b><small>{ar?'بيانات توضيحية':'Illustrative data'}</small></div><div className="mock-bars">{[36,60,44,72,55,85,66].map((h,i)=><i key={i} style={{height:(h-index*3)+'%'}}/>)}</div></div><div className="mock-table">{[0,1,2].map(i=><div key={i}><i/><span>{ar?'عنصر تجريبي':'Sample item'} 0{i+1}</span><em>{ar?'مكتمل':'Complete'}</em></div>)}</div></div></div>}
      {service === 'automation-ai' && <div className="mock-ai">{index===0?<><div className="mock-ai-head"><span><Sparkles/></span><b>{ar?'كيف يمكنني مساعدتك؟':'How can I help?'}</b><small>{ar?'مساعد رقمي توضيحي':'Illustrative assistant'}</small></div><div className="mock-chat in">{ar?'أرشدني للخطوة التالية':'Help me find the next step'}</div><div className="mock-chat out">{ar?'بالتأكيد، لنبدأ معًا.':'Of course, let’s get started.'}</div><div className="mock-chat-input">{ar?'اكتب رسالتك...':'Type a message...'} <span>↗</span></div></>:index===1?<><b className="mock-panel-title">{title}</b><div className="mock-flow">{[<Bell key="1"/>,<Sparkles key="2"/>,<Check key="3"/>].map((icon,i)=><div key={i}><span>{icon}</span><b>{(ar?['بداية','معالجة','إنجاز']:['Trigger','Process','Complete'])[i]}</b><small>{ar?'خطوة تلقائية':'Automated step'}</small></div>)}</div></>:<><b className="mock-panel-title">{title}</b><div className="mock-ai-insight"><Sparkles/><div><b>{ar?'ملخص ذكي':'Smart summary'}</b><small>{ar?'قراءة أوضح للمعلومات':'A clearer view of your data'}</small></div></div><div className="mock-ring"><span>◎</span><div><i/><i/><i/></div></div><div className="mock-mini-bars">{[35,52,45,76,58,87,72].map((n,i)=><i key={i} style={{height:n+'%'}}/>)}</div></>}</div>}
      {service === 'design' && <div className={'mock-design design-'+index}>{index===0?<><div className="mock-design-heading"><small>UI / UX</small><strong>{ar?'تجارب أقرب للناس':'Designed for people'}</strong><span>{ar?'وضوح في كل خطوة':'Clarity at every step'}</span><i>{ar?'ابدأ الاستكشاف':'Explore now'}</i></div><div className="mock-design-screen"><span/><b/><i/><i/><i/></div></>:index===1?<><small>BRAND IDENTITY</small><div className="mock-identity-mark">✳</div><strong>{ar?'هوية لها حضور':'A memorable identity'}</strong><div className="mock-swatches"><i/><i/><i/><i/></div></>:<><small>DESIGN SYSTEM</small><strong>{ar?'تفاصيل متناسقة':'Designed together'}</strong><div className="mock-system-grid"><div><b>Aa</b><small>Typography</small></div><div><span>● ● ●</span><small>Colors</small></div><div><i>Button ↗</i><small>Components</small></div></div></>}</div>}
      {service === 'social-media' && <div className={'mock-social social-'+index}>{index===0?<><div className="mock-social-art"><Sparkles/><strong>{ar?'فكرة تستحق المشاركة':'Made to be shared'}</strong><small>{ar?'تصميم محتوى إبداعي':'CREATIVE CONTENT'}</small></div><div className="mock-social-actions"><Heart/><MessageCircle/><span/><ShoppingBag/></div></>:index===1?<><b className="mock-panel-title">{title}</b><div className="mock-calendar"><div>{['M','T','W','T','F'].map((d,i)=><b key={i}>{d}</b>)}</div>{[0,1,2].map(row=><div key={row}>{[0,1,2,3,4].map(col=><i key={col} className={(row+col+index)%3===0?'filled':''}/>)}</div>)}</div><div className="mock-social-note"><CalendarDays/>{ar?'تخطيط المحتوى':'Content planning'}</div></>:<><b className="mock-panel-title">{title}</b><div className="mock-social-metrics"><span><small>{ar?'المحتوى':'Content'}</small><b>12</b></span><span><small>{ar?'الحملات':'Campaigns'}</small><b>03</b></span></div><div className="mock-mini-bars">{[25,45,39,66,55,72,88].map((n,i)=><i key={i} style={{height:n+'%'}}/>)}</div><small className="mock-data-note">{ar?'بيانات توضيحية':'Illustrative data'}</small></>}</div>}
    </div>
  </div>;
}
