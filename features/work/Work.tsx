
'use client';

import { Search } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import {useState} from 'react';
import { projectDemosEnabled } from '../../config/demo-access';
import { normalizeServiceId } from '../../content/catalog/services';
import { sampleProjects } from '../../content/projects';
import { projectsForService } from '../../content/portfolio/projects';
import { socialMediaExamples } from '../../content/portfolio/social-media-examples';
import { storeOperationExamples } from '../../content/portfolio/store-operation-examples';
import { services } from '../../content/services';
import { filterProjects, sortProjects, visibleWorkProjects } from '../../lib/project-display';
import type { Project } from '../../lib/types';
import { CTA, PageHero, ProjectCard, useSite } from '../../shared/site/Site';
import {ProjectLightbox} from '../portfolio/ProjectFrame';
import {
  PortfolioIndex,
  portfolioExamplesForService
} from '../portfolio/PortfolioPages';

export function Work({ projects }: {
  projects: Project[];
}) {
  const { t, pick } = useSite();
  const [selectedImage, setSelectedImage] = useState(-1);
  const params = useSearchParams();
  const router = useRouter();

  const category = params.get('category') || 'all';
  const search = params.get('q') || '';
  const sort = params.get('sort') === 'latest'
    ? 'latest'
    : 'featured';

  // تبقى النماذج القديمة متاحة في بياناتها دون عرض بطاقاتها هنا.
  const publishedProjects = visibleWorkProjects(projects, sampleProjects.map(project => project.cover))
    .map(project => ({ ...project, category: normalizeServiceId(project.category) ?? project.category }));
  const matchingProjects = sortProjects(filterProjects(publishedProjects, category, search), sort);
  const categories = services.filter(service =>
    (service.slug === 'social-media' && socialMediaExamples.length > 0) ||
    (service.slug === 'store-operations' && storeOperationExamples.length > 0) ||
    projectsForService(service.slug).length > 0 ||
    portfolioExamplesForService(service.slug).length > 0 ||
    publishedProjects.some(project => project.category === service.slug)
  );
  const otherCategories = [...new Set(publishedProjects.map(project => project.category))]
    .filter(value => !services.some(service => service.slug === value));

  function change(key: string, value: string) {
    const next = new URLSearchParams(params.toString());

    if (value && value !== 'all') {
      next.set(key, value);
    } else {
      next.delete(key);
    }

    router.replace(
      '/work' + (next.size ? '?' + next.toString() : ''),
      { scroll: false }
    );
  }

  return <>
    <PageHero
      label={t('work.page.work')}
      title={t(
        projectDemosEnabled
          ? 'work.page.workExploreExperiencesTry'
          : 'portfolio.pages.appliedProjects'
      )}
      desc={t('work.page.clientProjectsTeamWork')}
    />

    <PortfolioIndex service={category} search={search} sort={sort} managedResultCount={matchingProjects.length} tools={
      <div className="work-tools">

        {/* التصنيفات */}
        <div
          className="pills"
          role="group"
          aria-label={t('work.page.projectCategory')}
        >
          <button
            aria-pressed={category === 'all'}
            className={category === 'all' ? 'active' : ''}
            onClick={() => change('category', 'all')}
          >
            {t('work.page.all')}
          </button>

          {categories.map(service => (
            <button
              key={service.slug}
              aria-pressed={category === service.slug}
              className={
                category === service.slug ? 'active' : ''
              }
              onClick={() => change('category', service.slug)}
            >
              {pick(service.ar, service.en)}
            </button>
          ))}
          {otherCategories.map(value => (
            <button key={value} aria-pressed={category === value} className={category === value ? 'active' : ''} onClick={() => change('category', value)}>
              {value.replaceAll('-', ' ')}
            </button>
          ))}
        </div>

        {/* البحث عن مشروع */}
        <label className="search-field">
          <Search size={17} />

          <span className="sr-only">
            {t('work.page.searchProjects')}
          </span>

          <input
            type="search"
            value={search}
            onChange={event =>
              change('q', event.target.value)
            }
            placeholder={t('work.page.searchProjects2')}
          />
        </label>

        {/* ترتيب المشاريع */}
        <label className="sort-field">
          <span className="sr-only">
            {t('work.page.sortProjects')}
          </span>

          <select
            value={sort}
            onChange={event =>
              change(
                'sort',
                event.target.value === 'featured'
                  ? 'all'
                  : event.target.value
              )
            }
          >
            <option value="featured">
              {t('work.page.featuredFirst')}
            </option>

            <option value="latest">
              {t('work.page.latest')}
            </option>
          </select>
        </label>

      </div>
    } />

    {matchingProjects.length > 0 && <section className="section container work-managed-projects">
      <div className="projects-grid work-grid">
        {matchingProjects.map((project, index) => <ProjectCard key={project.id} project={project} onEnlarge={() => setSelectedImage(index)} />)}
      </div>
      <ProjectLightbox items={matchingProjects.map(project => ({image: project.cover, name: {ar: project.title, en: project.titleEn || project.title}}))} index={selectedImage} onChange={setSelectedImage} />
    </section>}

    <CTA />
  </>;
}
