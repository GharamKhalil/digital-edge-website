
'use client';

import { Search } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { projectDemosEnabled } from '../../config/demo-access';
import { projectsForService } from '../../content/portfolio/projects';
import { services } from '../../content/services';
import type { Project } from '../../lib/types';
import { CTA, PageHero, useSite } from '../../shared/site/Site';
import {
  PortfolioIndex,
  portfolioExamplesForService
} from '../portfolio/PortfolioPages';

export function Work({ projects }: {
  projects: Project[];
}) {
  const { t, pick } = useSite();
  const params = useSearchParams();
  const router = useRouter();

  const category = params.get('category') || 'all';
  const search = params.get('q') || '';
  const sort = params.get('sort') === 'latest'
    ? 'latest'
    : 'featured';

  const categories = services.filter(service =>
    projectsForService(service.slug).length > 0 ||
    portfolioExamplesForService(service.slug).length > 0
  );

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

    {/* أدوات البحث والتصنيفات والترتيب */}
    <section className="section container">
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
    </section>

    {/* عرض المشاريع الجديدة فقط */}
    <PortfolioIndex service={category} />

    <CTA />
  </>;
}
