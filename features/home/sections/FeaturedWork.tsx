'use client';
// المشاريع المنشورة المميزة فقط؛ إدارة البيانات تبقى في لوحة الإدارة.
import FeaturedCarousel from './FeaturedCarousel';
import { projectDemosEnabled } from '../../../config/demo-access';
import type { Project } from '../../../lib/types';
import { useSite, SectionHeading, Button } from '../../../shared/site/Site';
export default function FeaturedWork({ projects }: {
  projects: Project[];
}) {
  const { t } = useSite();
  const featured = projects.filter(project => project.featured && project.published && !project.archived);
  return <section className="container section home-featured">
    <SectionHeading label={t('home.featuredWork.selectedWork')} title={t('home.featuredWork.exploreWhatBuild')} desc={t('home.featuredWork.clearContextEachProject')} />
    {featured.length ? <FeaturedCarousel projects={featured}/> : <div className="empty-state">
      <h3>
        {t('home.featuredWork.selectedWorkAppear')}
      </h3>
      {projectDemosEnabled && <p>
        {t('home.featuredWork.exploreIllustrativeConceptsExperience')}
      </p>}
      {projectDemosEnabled && <Button to="/demos" secondary>
        {t('home.featuredWork.experienceLab')}
      </Button>}
    </div>}
    <div className="section-action">
      <Button to="/work" secondary>
        {t('home.featuredWork.work')}
      </Button>
    </div>
  </section>;
}
