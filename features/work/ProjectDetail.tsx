// features/work/ProjectDetail.tsx — دراسة حالة مشروع الإدارة. كل قسم اختياري ويختفي عند غياب بياناته؛ لا نص بديل مختلق.
'use client';
import Link from 'next/link';
import { ExternalLink } from 'lucide-react';
import { Button, CTA, Eyebrow, PageHero, useSite } from '../../components/site';
import { services } from '../../content/services';
import { sectorById } from '../../content/catalog/sectors';
import { projectKind } from '../../lib/project-display';
import type { Project } from '../../lib/types';
import { demoMeta } from '../demos/demoMeta';
import { ProjectGallery } from './ProjectGallery';
export function ProjectDetail({ project: p, preview = false }: {
  project: Project;
  preview?: boolean;
}) {
  const { t, lang, href } = useSite();
  const pick = (ar?: string, en?: string) => ((lang === 'ar' ? ar : en || ar) || '').trim();
  const title = pick(p.title, p.titleEn);
  const images = p.cover ? [p.cover, ...(p.gallery || [])] : [...(p.gallery || [])];
  const captions = images.map(src => {
    if (src === p.cover) return { alt: pick(p.coverAlt, p.coverAltEn) || title, caption: '' };
    const caption = p.galleryCaptions?.[p.gallery?.indexOf(src) ?? -1];
    const text = caption ? pick(caption.ar, caption.en) : '';
    return { alt: text || title, caption: text };
  });
  const sections = [
    [t('الفكرة والاحتياج', 'The idea & challenge'), pick(p.challenge, p.challengeEn)],
    [t('الحل', 'The solution'), pick(p.solution, p.solutionEn)],
    [t('نطاق عملنا', 'Our contribution'), pick(p.scope, p.scopeEn)],
    [t('النتائج', 'Results'), pick(p.results, p.resultsEn)],
  ].filter(([, body]) => body);
  const service = services.find(item => item.slug === p.category);
  const sector = p.sector ? sectorById(p.sector) : undefined;
  return <>
    {preview && <div className="admin-preview-bar" role="note">
      <strong>{p.published && !p.archived ? t('معاينة — هذا المشروع منشور.', 'Preview — this project is published.') : t('معاينة — هذا المشروع غير ظاهر للزوار.', 'Preview — visitors cannot see this project.')}</strong>
      <Link className="small-btn" href={href('/admin/projects/' + p.id + '/edit')}>{t('العودة للتعديل', 'Back to editing')}</Link>
    </div>}
    <PageHero label={t(...projectKind(p.kind))} title={title} desc={pick(p.description, p.descriptionEn)} />
    <section className="container project-detail">
      {images.length > 0 && <ProjectGallery images={images} title={title} captions={captions} />}
      <div className="project-body">
        <div>
          {sections.length > 0 && <>
            <Eyebrow>
              {t('خلف التجربة', 'BEHIND THE EXPERIENCE')}
            </Eyebrow>
            <h2>
              {t('من الاحتياج إلى التنفيذ.', 'From need to execution.')}
            </h2>
            {sections.map(([heading, body]) => <div className="project-section" key={heading}>
              <h3>{heading}</h3>
              <p>{body}</p>
            </div>)}
          </>}
          {!!p.technologies?.length && <div className="project-section project-tech">
            <h3>{t('التقنيات', 'Technologies')}</h3>
            <ul dir="ltr">{p.technologies.map(item => <li key={item}>{item}</li>)}</ul>
          </div>}
          {p.kind === 'demo' && <p className="notice">
            {t('هذا نموذج توضيحي ببيانات تجريبية، وليس مشروع عميل أو منتجًا جاهزًا للاستخدام الإنتاجي.', 'An illustrative concept with sample data, not a client commission or a production-ready product.')}
          </p>}
        </div>
        <aside className="project-info">
          <h3>
            {t('استكشف التجربة', 'Explore the experience')}
          </h3>
          <p>
            {service ? t(service.ar, service.en) : p.category.replaceAll('-', ' ')}
            {sector && <> · {sector.name[lang]}</>}
          </p>
          {p.demo && Object.hasOwn(demoMeta, p.demo) && <Button to={'/demos/' + p.demo}>
            {t('جرّب المشروع', 'Try the demo')}
          </Button>}
          {p.demoUrl && <a className="btn" href={p.demoUrl} target="_blank" rel="noopener noreferrer">
            {t('فتح التجربة', 'Open demo')}
            <ExternalLink size={16} />
          </a>}
          {p.videoUrl && <a className="btn secondary" href={p.videoUrl} target="_blank" rel="noopener noreferrer">
            {t('شاهد فيديو الاستخدام', 'Watch walkthrough')}
            <ExternalLink size={16} />
          </a>}
          {p.url && <a className="btn secondary" href={p.url} target="_blank" rel="noopener noreferrer">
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
