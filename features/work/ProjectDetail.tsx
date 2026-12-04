// features/work/ProjectDetail.tsx — دراسة حالة مشروع الإدارة. كل قسم اختياري ويختفي عند غياب بياناته؛ لا نص بديل مختلق.
'use client';
import Link from 'next/link';
import { ExternalLink } from 'lucide-react';
import { Button, CTA, Eyebrow, PageHero, useSite } from '../../components/site';
import { projectDemosEnabled } from '../../config/demo-access';
import { services } from '../../content/services';
import { sectorById } from '../../content/catalog/sectors';
import { projectKindKey } from '../../lib/project-display';
import type { Project } from '../../lib/types';
import { demoMeta } from '../demos/demoMeta';
import { ProjectGallery } from './ProjectGallery';
export function ProjectDetail({ project: p, preview = false }: {
  project: Project;
  preview?: boolean;
}) {
  const { t, lang, href } = useSite();
  // حقول المشروع الاختيارية: الإنجليزية تعود إلى العربية إذا لم تُترجم بعد.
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
    [t('work.projectDetail.ideaChallenge'), pick(p.challenge, p.challengeEn)],
    [t('work.projectDetail.solution'), pick(p.solution, p.solutionEn)],
    [t('work.projectDetail.contribution'), pick(p.scope, p.scopeEn)],
    [t('work.projectDetail.results'), pick(p.results, p.resultsEn)],
  ].filter(([, body]) => body);
  const service = services.find(item => item.slug === p.category);
  const sector = p.sector ? sectorById(p.sector) : undefined;
  return <>
    {preview && <div className="admin-preview-bar" role="note">
      <strong>{p.published && !p.archived ? t('work.projectDetail.previewProjectPublished') : t('work.projectDetail.previewVisitorsCannotSee')}</strong>
      <Link className="small-btn" href={href('/admin/projects/' + p.id + '/edit')}>{t('work.projectDetail.backEditing')}</Link>
    </div>}
    <PageHero label={t(projectKindKey(p.kind))} title={title} desc={pick(p.description, p.descriptionEn)} />
    <section className="container project-detail">
      {images.length > 0 && <ProjectGallery images={images} title={title} captions={captions} />}
      <div className="project-body">
        <div>
          {sections.length > 0 && <>
            <Eyebrow>
              {t('work.projectDetail.behindExperience')}
            </Eyebrow>
            <h2>
              {t('work.projectDetail.needExecution')}
            </h2>
            {sections.map(([heading, body]) => <div className="project-section" key={heading}>
              <h3>{heading}</h3>
              <p>{body}</p>
            </div>)}
          </>}
          {!!p.technologies?.length && <div className="project-section project-tech">
            <h3>{t('work.projectDetail.technologies')}</h3>
            <ul dir="ltr">{p.technologies.map(item => <li key={item}>{item}</li>)}</ul>
          </div>}
          {p.kind === 'demo' && <p className="notice">
            {t('work.projectDetail.illustrativeConceptSampleData')}
          </p>}
        </div>
        <aside className="project-info">
          <h3>
            {t('work.projectDetail.exploreExperience')}
          </h3>
          <p>
            {service ? pick(service.ar, service.en) : p.category.replaceAll('-', ' ')}
            {sector && <> · {sector.name[lang]}</>}
          </p>
          {projectDemosEnabled && p.demo && Object.hasOwn(demoMeta, p.demo) && <Button to={'/demos/' + p.demo}>
            {t('work.projectDetail.tryDemo')}
          </Button>}
          {projectDemosEnabled && p.demoUrl && <a className="btn" href={p.demoUrl} target="_blank" rel="noopener noreferrer">
            {t('work.projectDetail.openDemo')}
            <ExternalLink size={16} />
          </a>}
          {p.videoUrl && <a className="btn secondary" href={p.videoUrl} target="_blank" rel="noopener noreferrer">
            {t('work.projectDetail.watchWalkthrough')}
            <ExternalLink size={16} />
          </a>}
          {(projectDemosEnabled || (p.kind !== 'demo' && p.url !== p.demoUrl)) && p.url && <a className="btn secondary" href={p.url} target="_blank" rel="noopener noreferrer">
            {t('work.projectDetail.openWebsite')}
            <ExternalLink size={16} />
          </a>}
          <Button to={'/project-builder?reference=' + p.slug} secondary>
            {t('work.projectDetail.requestSimilarProject')}
          </Button>
        </aside>
      </div>
    </section>
    <CTA />
  </>;
}
