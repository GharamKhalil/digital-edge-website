'use client';
import {RotateCcw} from 'lucide-react';
import {useState} from 'react';
import {ImageReveal, MagneticButton, PageTransition, Parallax, RotatingText, ScrollReveal, Stagger, TextReveal, motionTokens} from '../../animations';
import {serviceCatalog} from '../../content/catalog/services';
import {Button, Card} from '../../shared/components';
import {useSite} from '../../shared/site/Site';

// قسم الحركة في الصفحة المرجعية: الرموز وقيمها، وعرض حي لكل مكوّن. "إعادة التشغيل" يعيد تركيب العروض
// فيشغّل حركات الظهور كما تحدث بعد تنقل داخل الموقع. مع تقليل الحركة يظهر كل شيء ثابتًا ومكتملًا.
export function MotionReference() {
  const {t, lang} = useSite();
  const [replay, setReplay] = useState(0);
  const [route, setRoute] = useState(0);
  const services = serviceCatalog.map(service => service.shortName[lang]);
  return <section className="dsr-section" aria-labelledby="dsr-motion" id="motion">
    <h2 id="dsr-motion" className="ds-h3">{t('الحركة (GSAP)', 'Motion (GSAP)')}</h2>
    <p className="ds-muted">{t('العربية تتحرك بالأسطر أو الكلمات الكاملة فقط. لا شيء يُخفى قبل التحميل أو دون JavaScript. التحرير في animations/motion-tokens.ts.', 'Arabic moves by whole lines or words only. Nothing is hidden before hydration or without JavaScript. Edit values in animations/motion-tokens.ts.')}</p>
    <div className="dsr-table-wrap"><table className="dsr-table" dir="ltr">
      <tbody>
        {Object.entries(motionTokens.duration).map(([name, value]) => <tr key={name}><td><code>duration.{name}</code></td><td>{Math.round(value * 1000)}ms</td></tr>)}
        {Object.entries(motionTokens.stagger).map(([name, value]) => <tr key={name}><td><code>stagger.{name}</code></td><td>{Math.round(value * 1000)}ms</td></tr>)}
        {Object.entries(motionTokens.ease).map(([name, value]) => <tr key={name}><td><code>ease.{name}</code></td><td>{value}</td></tr>)}
        {Object.entries(motionTokens.distance).map(([name, value]) => <tr key={name}><td><code>distance.{name}</code></td><td>{value}px</td></tr>)}
      </tbody>
    </table></div>

    <div className="dsr-row"><Button variant="secondary" icon={<RotateCcw size={16} aria-hidden="true" />} onClick={() => setReplay(count => count + 1)}>{t('إعادة تشغيل العروض', 'Replay demos')}</Button></div>

    <div key={replay} className="dsr-motion" data-testid="motion-demos">
      <div>
        <p className="ds-eyebrow">TextReveal · lines</p>
        <TextReveal as="p" className="ds-h2" trigger="mount" text={t('نبني مستقبل أعمالك رقميًا.', 'We engineer your digital future.')} />
        <p className="ds-eyebrow">TextReveal · words</p>
        <TextReveal as="p" className="ds-body" split="words" trigger="mount" text={t('نصمم ونطور ونشغّل حلولًا رقمية للمصانع والمتاجر والشركات والمنشآت الخدمية.', 'We design, build and run digital solutions for factories, stores, companies and service organisations.')} />
      </div>
      <div>
        <p className="ds-eyebrow">RotatingText</p>
        <p className="ds-h3">{t('نبني لك', 'We build')} <RotatingText items={services} srLabel={services.join(t('، ', ', '))} pauseLabel={t('إيقاف الحركة', 'Pause animation')} playLabel={t('تشغيل الحركة', 'Play animation')} /></p>
      </div>
      <div>
        <p className="ds-eyebrow">MagneticButton · PageTransition</p>
        <div className="dsr-row">
          <MagneticButton><Button>{t('ابدأ مشروعك', 'Start a project')}</Button></MagneticButton>
          <Button variant="secondary" onClick={() => setRoute(value => value + 1)}>{t('محاكاة تغيير الصفحة', 'Simulate a route change')}</Button>
        </div>
        <PageTransition routeKey={String(route)}><Card title={t('صفحة رقم ', 'Page #') + (route + 1)}><p className="ds-muted">{t('يظهر المحتوى بانزلاق قصير بعد التنقل داخل الموقع فقط.', 'Content slides in only after in-site navigation.')}</p></Card></PageTransition>
      </div>
      <div>
        <p className="ds-eyebrow">ScrollReveal · Stagger</p>
        <ScrollReveal><Card title={t('كشف عند التمرير', 'Reveal on scroll')}><p className="ds-muted">{t('يُكشف مرة واحدة عند الوصول إليه.', 'Revealed once when reached.')}</p></Card></ScrollReveal>
        <Stagger className="dsr-grid">{[1, 2, 3].map(n => <Card key={n} title={t('عنصر ', 'Item ') + n} />)}</Stagger>
      </div>
      <div>
        <p className="ds-eyebrow">ImageReveal · Parallax</p>
        <ImageReveal><img src="/assets/systems.webp" alt={t('مثال لوحة نظام', 'Example system dashboard')} width={1600} height={1000} loading="lazy" /></ImageReveal>
        <Parallax><p className="ds-muted">{t('هذا السطر يتحرك ببطء مع التمرير على الكمبيوتر فقط.', 'This line drifts with scrolling on desktop only.')}</p></Parallax>
      </div>
    </div>
  </section>;
}
