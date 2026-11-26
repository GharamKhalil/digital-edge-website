'use client';
import { Suspense } from 'react';
import { Site, useSite } from '../../shared/site/Site';
function WorkError({ reset }: {
  reset: () => void;
}) {
  const { t } = useSite(); return <section className="container section empty-state">
    <h1>
      {t('تعذر عرض الأعمال الآن', 'Projects could not be loaded')}
    </h1>
    <p>
      {t('أعد المحاولة أو تواصل معنا إن استمرت المشكلة.', 'Please try again or contact us if the problem continues.')}
    </p>
    <button className="btn" onClick={reset}>
      {t('إعادة المحاولة', 'Try again')}
    </button>
  </section>;
}
export default function Error({ reset }: {
  reset: () => void;
}) {
  return <Suspense>
    <Site>
      <WorkError reset={reset} />
    </Site>
  </Suspense>;
}
