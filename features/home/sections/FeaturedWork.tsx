'use client';
// المشاريع المنشورة المميزة فقط؛ إدارة البيانات تبقى في لوحة الإدارة.
import FeaturedCarousel from './FeaturedCarousel';
import type { Project } from '../../../lib/types';
import { useSite, SectionHeading, Button } from '../../../shared/site/Site';
export default function FeaturedWork({ projects }: {
  projects: Project[];
}) {
  const { t } = useSite();
  const featured = projects.filter(project => project.featured && project.published && !project.archived);
  return <section className="container section home-featured">
    <SectionHeading label={t('أعمال مختارة', 'SELECTED WORK')} title={t('تعرّف على ما يمكن بناؤه', 'Explore what we can build')} desc={t('تفاصيل واضحة لكل عمل، وتجربة تفاعلية حين تتوفر.', 'Clear context for each project, with an interactive demo where available.')} />
    {featured.length ? <FeaturedCarousel projects={featured}/> : <div className="empty-state">
      <h3>
        {t('الأعمال المختارة ستظهر هنا', 'Selected work will appear here')}
      </h3>
      <p>
        {t('يمكنك استكشاف النماذج التوضيحية في مركز التجارب.', 'Explore illustrative concepts in the experience lab.')}
      </p>
      <Button to="/demos" secondary>
        {t('مركز التجارب', 'Experience lab')}
      </Button>
    </div>}
    <div className="section-action">
      <Button to="/work" secondary>
        {t('جميع الأعمال', 'All our work')}
      </Button>
    </div>
  </section>;
}
