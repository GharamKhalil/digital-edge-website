// features/work/ProjectDetail.tsx — واجهة مستقلة؛ المحتوى داخل هذا الملف والتنسيق بجانبه.
'use client';
import { ExternalLink } from 'lucide-react';
import { Button, CTA, Eyebrow, PageHero, useSite } from '../../components/site';
import { services } from '../../content/services';
import { projectKind } from '../../lib/project-display';
import type { Project } from '../../lib/types';
import { demoMeta } from '../demos/demoMeta';
import { ProjectGallery } from './ProjectGallery';
export function ProjectDetail({ project: p }: {
  project: Project;
}) {
  const { t, lang } = useSite();
  const images = [p.cover, ...(p.gallery || [])];
  return <>
    <PageHero label={t(...projectKind(p.kind))} title={lang === 'ar' ? p.title : p.titleEn || p.title} desc={lang === 'ar' ? p.description : p.descriptionEn || p.description} />
    <section className="container project-detail">
      <ProjectGallery images={images} title={lang === 'ar' ? p.title : p.titleEn || p.title} />
      <div className="project-body">
        <div>
          <Eyebrow>
            {t('خلف التجربة', 'BEHIND THE EXPERIENCE')}
          </Eyebrow>
          <h2>
            {t('من الاحتياج إلى التنفيذ.', 'From need to execution.')}
          </h2>
          <h3>
            {t('الفكرة والاحتياج', 'The idea & challenge')}
          </h3>
          <p>
            {p.challenge || t('تجربة رقمية تساعد المستخدم على إنجاز مهامه بوضوح.', 'A digital experience designed to help users complete their tasks.')}
          </p>
          <h3>
            {t('نطاق عملنا', 'Our contribution')}
          </h3>
          <p>
            {p.scope || t('تصميم التجربة والواجهات وتطوير النموذج التفاعلي.', 'Experience design, interface design and interactive implementation.')}
          </p>
          {p.kind === 'demo' && <p className="notice">
            {t('هذا نموذج توضيحي ببيانات تجريبية، وليس مشروع عميل أو منتجًا جاهزًا للاستخدام الإنتاجي.', 'An illustrative concept with sample data, not a client commission or a production-ready product.')}
          </p>}
        </div>
        <aside className="project-info">
          <h3>
            {t('استكشف التجربة', 'Explore the experience')}
          </h3>
          <p>
            {services.find(service => service.slug === p.category) ? t(services.find(service => service.slug === p.category)!.ar, services.find(service => service.slug === p.category)!.en) : p.category.replaceAll('-', ' ')}
          </p>
          {p.demo && Object.hasOwn(demoMeta, p.demo) && <Button to={'/demos/' + p.demo}>
            {t('جرّب المشروع', 'Try the demo')}
          </Button>}
          {p.demoUrl && <a className="btn" href={p.demoUrl} target="_blank" rel="noreferrer">
            {t('فتح التجربة', 'Open demo')}
            <ExternalLink size={16} />
          </a>}
          {p.videoUrl && <a className="btn secondary" href={p.videoUrl} target="_blank" rel="noreferrer">
            {t('شاهد فيديو الاستخدام', 'Watch walkthrough')}
            <ExternalLink size={16} />
          </a>}
          {p.url && <a className="btn secondary" href={p.url} target="_blank" rel="noreferrer">
            {t('افتح الموقع', 'Open website')}
            <ExternalLink size={16} />
          </a>}
          <Button to={'/project-builder?reference=' + p.slug} secondary>
            {t('اطلب مشروعًا مشابهًا', 'Request a similar project')}
          </Button>
        </aside>
      </div>
    </section>
    <CTA />
  </>;
}
