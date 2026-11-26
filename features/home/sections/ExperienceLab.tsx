'use client';
// ExperienceLab: المكون والتفاعل الخاص بالقسم. التنسيق في ExperienceLab.css
import { MousePointer2 } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useNearViewport } from '../../../shared/hooks/useNearViewport';
import { Button, Eyebrow, useSite } from '../../../shared/site/Site';
const DigitalScene = dynamic(() => import('../../../shared/three/DigitalScene'), {
  ssr: false, loading: () => <div className="three-loading">
    <img src="/assets/hero.webp" alt="" />
  </div>
});
export default function ExperienceLab() {
  const { t, href } = useSite();
  const { ref, ready } = useNearViewport();
  return (<section className="container section studio-lab-section">
    <div className="lab-heading">
      <div>
        <Eyebrow>
          {t('03 / مساحة تفاعلية', '03 / INTERACTIVE PLAYGROUND')}
        </Eyebrow>
        <h2>
          {t('لا تكتفِ بالمشاهدة.', 'Don’t just look.')}
          <br />
          <em>
            {t('جرّب زاوية مختلفة.', 'Explore another angle.')}
          </em>
        </h2>
      </div>
      <p>
        {t('دوّر المجسّم واختر نوع الحل، أو انتقل إلى نماذج تعمل لتجربة رحلة المستخدم بنفسك.', 'Rotate the model and switch solutions, or explore working demos to try the user journey yourself.')}
      </p>
    </div>
    <div ref={ref}>
      {ready ? <DigitalScene /> : <div className="three-loading">
        <img src="/assets/hero.webp" width={1200} height={900} loading="lazy" alt={t('معاينة الحلول الرقمية؛ يظهر المجسّم عند الاقتراب من القسم.', 'Digital solutions preview; the model loads as you approach this section.')} />
      </div>}
    </div>
    <div className="lab-bottom">
      <span>
        <MousePointer2 size={15} />
        {t('تفاعل بالسحب أو بأزرار التحكم', 'Drag to explore, or use the controls')}
      </span>
      <Button to="/demos" secondary>
        {t('افتح مركز التجارب', 'Open the experience lab')}
      </Button>
    </div>
  </section>);
}
