'use client';
import { Suspense } from 'react';
import { Site, useSite } from '../../shared/site/Site';
function WorkError({ reset }: {
  reset: () => void;
}) {
  const { t } = useSite(); return <section className="container section empty-state">
    <h1>
      {t('work.error.projectsCouldLoaded')}
    </h1>
    <p>
      {t('work.error.pleaseTryAgainContact')}
    </p>
    <button className="btn" onClick={reset}>
      {t('work.error.tryAgain')}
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
