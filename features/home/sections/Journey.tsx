'use client';
// Journey: المكون والتفاعل الخاص بالقسم. التنسيق في Journey.css
import { Check } from 'lucide-react';
import { useState } from 'react';
import { steps } from '../../../content/services';
import { Button, Eyebrow, useSite } from '../../../shared/site/Site';
export default function Journey() {
  const { t, href } = useSite();
  const [phase, setPhase] = useState(0);
  return (<section className="studio-journey">
    <div className="container section">
      <div className="journey-top">
        <div>
          <Eyebrow>
            {t('06 / طريقة العمل', '06 / OUR PROCESS')}
          </Eyebrow>
          <h2>
            {t('من أول سؤال،', 'From the first question,')}
            <br />
            {t('إلى آخر تفصيلة.', 'to the final detail.')}
          </h2>
        </div>
        <Button to="/process" secondary>
          {t('تعرّف على رحلتنا', 'Explore our process')}
        </Button>
      </div>
      <div className="journey-tabs">
        {steps.map((s, i) => <button key={i} aria-pressed={phase === i} aria-controls="journey-detail" onClick={() => setPhase(i)} className={phase === i ? 'active' : ''}>
          <span>0{i + 1}</span>
          <strong>
            {t(s[0], s[1])}
          </strong>
          <div className="journey-line" />
        </button>)}
      </div>
      <div className="journey-detail" id="journey-detail" aria-live="polite">
        <span className="journey-large">0{phase + 1}</span>
        <div>
          <h3>
            {t(steps[phase][0], steps[phase][1])}
          </h3>
          <p>
            {t(steps[phase][2], steps[phase][3])}
          </p>
        </div>
        <div className="journey-delivery">
          <Check size={20} />
          <span>
            <small>
              {t('ما تستلمه في هذه المرحلة', 'WHAT YOU RECEIVE')}
            </small>
            <strong>
              {t(steps[phase][4], steps[phase][5])}
            </strong>
          </span>
        </div>
      </div>
    </div>
  </section>);
}
