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
    <h2 id="dsr-motion" className="ds-h3">{t('designSystem.motionReference.motionGsap')}</h2>
    <p className="ds-muted">{t('designSystem.motionReference.arabicMovesWholeLines')}</p>
    <div className="dsr-table-wrap"><table className="dsr-table" dir="ltr">
      <tbody>
        {Object.entries(motionTokens.duration).map(([name, value]) => <tr key={name}><td><code>duration.{name}</code></td><td>{Math.round(value * 1000)}ms</td></tr>)}
        {Object.entries(motionTokens.stagger).map(([name, value]) => <tr key={name}><td><code>stagger.{name}</code></td><td>{Math.round(value * 1000)}ms</td></tr>)}
        {Object.entries(motionTokens.ease).map(([name, value]) => <tr key={name}><td><code>ease.{name}</code></td><td>{value}</td></tr>)}
        {Object.entries(motionTokens.distance).map(([name, value]) => <tr key={name}><td><code>distance.{name}</code></td><td>{value}px</td></tr>)}
      </tbody>
    </table></div>

    <div className="dsr-row"><Button variant="secondary" icon={<RotateCcw size={16} aria-hidden="true" />} onClick={() => setReplay(count => count + 1)}>{t('designSystem.motionReference.replayDemos')}</Button></div>

    <div key={replay} className="dsr-motion" data-testid="motion-demos">
      <div>
        <p className="ds-eyebrow">TextReveal · lines</p>
        <TextReveal as="p" className="ds-h2" trigger="mount" text={t('designSystem.motionReference.engineerDigitalFuture')} />
        <p className="ds-eyebrow">TextReveal · words</p>
        <TextReveal as="p" className="ds-body" split="words" trigger="mount" text={t('designSystem.motionReference.designBuildRunDigital')} />
      </div>
      <div>
        <p className="ds-eyebrow">RotatingText</p>
        <p className="ds-h3">{t('designSystem.motionReference.build')} <RotatingText items={services} srLabel={services.join(t('designSystem.motionReference.text'))} pauseLabel={t('designSystem.motionReference.pauseAnimation')} playLabel={t('designSystem.motionReference.playAnimation')} /></p>
      </div>
      <div>
        <p className="ds-eyebrow">MagneticButton · PageTransition</p>
        <div className="dsr-row">
          <MagneticButton><Button>{t('common.startProject')}</Button></MagneticButton>
          <Button variant="secondary" onClick={() => setRoute(value => value + 1)}>{t('designSystem.motionReference.simulateRouteChange')}</Button>
        </div>
        <PageTransition routeKey={String(route)}><Card title={t('designSystem.motionReference.page') + (route + 1)}><p className="ds-muted">{t('designSystem.motionReference.contentSlidesOnlyAfter')}</p></Card></PageTransition>
      </div>
      <div>
        <p className="ds-eyebrow">ScrollReveal · Stagger</p>
        <ScrollReveal><Card title={t('designSystem.motionReference.revealScroll')}><p className="ds-muted">{t('designSystem.motionReference.revealedOnceWhenReached')}</p></Card></ScrollReveal>
        <Stagger className="dsr-grid">{[1, 2, 3].map(n => <Card key={n} title={t('designSystem.motionReference.item') + n} />)}</Stagger>
      </div>
      <div>
        <p className="ds-eyebrow">ImageReveal · Parallax</p>
        <ImageReveal><img src="/assets/systems.webp" alt={t('designSystem.motionReference.exampleSystemDashboard')} width={1600} height={1000} loading="lazy" /></ImageReveal>
        <Parallax><p className="ds-muted">{t('designSystem.motionReference.lineDriftsScrollingDesktop')}</p></Parallax>
      </div>
    </div>
  </section>;
}
