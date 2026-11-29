'use client';
// المعرض: البحث والتصنيفات في الرابط، والبطاقة المشتركة داخل shared.
import { Search } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { projectsForService } from '../../content/portfolio/projects';
import { services } from '../../content/services';
import { filterProjects, sortProjects } from '../../lib/project-display';
import type { Project } from '../../lib/types';
import { Button, CTA, PageHero, ProjectCard, useSite } from '../../shared/site/Site';
import { PortfolioIndex } from '../portfolio/PortfolioPages';
export function Work({ projects }: {
  projects: Project[];
}) {
  const { t } = useSite();
  const params = useSearchParams();
  const router = useRouter();
  const category = params.get('category') || 'all';
  const search = params.get('q') || '';
  // الترتيب في الرابط أيضًا (?sort=latest) فتمكن مشاركة النتيجة؛ الافتراضي "المميز أولًا" دون معامل (المرحلة 09).
  const sort = params.get('sort') === 'latest' ? 'latest' : 'featured';
  const filtered = sortProjects(filterProjects(projects, category, search), sort);
  // التصنيف من الرابط (?category=معرّف الخدمة، كما في قائمة "أعمالنا" في الهيدر) يصفّي النماذج المبنية والمشاريع معًا.
  const categories = services.filter(service => projects.some(project => project.category === service.slug) || projectsForService(service.slug).length > 0);
  const onlyConcepts = !filtered.length && !search && category !== 'all' && projectsForService(category).length > 0;
  const unknown = [...new Set(projects.map(project => project.category))]
    .filter(value => !services.some(service => service.slug === value));
  function change(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value && value !== 'all')
      next.set(key, value);
    else
      next.delete(key);
    router.replace('/work' + (next.size ? '?' + next.toString() : ''), { scroll: false });
  }
  function reset() {
    const next = new URLSearchParams(params.toString());
    next.delete('q');
    next.delete('category');
    next.delete('sort');
    router.replace('/work' + (next.size ? '?' + next.toString() : ''), { scroll: false });
  }
  return <>
    <PageHero label={t('معرض الأعمال', 'OUR WORK')} title={t('أعمال تُشاهد. وتجارب تُستخدم.', 'Work to explore. Experiences to try.')} desc={t('مشاريع العملاء وأعمال الفريق والنماذج التطبيقية، مع توضيح دورنا وروابط التجربة حين تتوفر.', 'Client projects, team work and interactive concepts, with our contribution and demos where available.')} />
    <PortfolioIndex service={category} />
    <section className="section container">
      <div className="work-tools">
        <div className="pills" role="group" aria-label={t('تصنيف الأعمال', 'Project category')}>
          <button aria-pressed={category === 'all'} className={category === 'all' ? 'active' : ''} onClick={() => change('category', 'all')}>
            {t('الكل', 'All')}
          </button>
          {categories.map(service => <button key={service.slug} aria-pressed={category === service.slug} className={category === service.slug ? 'active' : ''} onClick={() => change('category', service.slug)}>
            {t(service.ar, service.en)}
          </button>)}
          {unknown.map(value => <button key={value} aria-pressed={category === value} className={category === value ? 'active' : ''} onClick={() => change('category', value)}>
            {value.replaceAll('-', ' ')}
          </button>)}
        </div>
        <label className="search-field">
          <Search size={17} />
          <span className="sr-only">
            {t('بحث المشاريع', 'Search projects')}
          </span>
          <input type="search" value={search} onChange={event => change('q', event.target.value)} placeholder={t('ابحث عن مشروع', 'Search projects')} />
        </label>
        <label className="sort-field">
          <span className="sr-only">{t('ترتيب الأعمال', 'Sort projects')}</span>
          <select value={sort} onChange={event => change('sort', event.target.value === 'featured' ? 'all' : event.target.value)}>
            <option value="featured">{t('المميز أولًا', 'Featured first')}</option>
            <option value="latest">{t('الأحدث', 'Latest')}</option>
          </select>
        </label>
      </div>
      <p className="results-count" role="status">
        {onlyConcepts ? t('أعمال هذه الخدمة نماذج تطبيقية معروضة أعلاه.', 'This service’s work is shown above as built concepts.') : <>
          {filtered.length}{' '}{t('أعمال معروضة', 'projects')}
        </>}
      </p>
      {filtered.length ? <div className="projects-grid work-grid">
        {filtered.map(project => <ProjectCard key={project.id} project={project} />)}
      </div> : onlyConcepts ? null : <div className="empty-state">
        <Search size={32} />
        <h2>
          {projects.length ? t('لا توجد أعمال تطابق البحث', 'No matching projects') : t('الأعمال الجديدة ستظهر هنا', 'New work will appear here')}
        </h2>
        <p>
          {t('استكشف مركز التجارب أو حدّث خيارات البحث.', 'Explore our experience lab or adjust your search.')}
        </p>
        {(search || category !== 'all' || sort !== 'featured') && <button className="small-btn" onClick={reset}>
          {t('إعادة التصفية', 'Reset filters')}
        </button>}
        <Button to="/demos" secondary>
          {t('افتح مركز التجارب', 'Open the experience lab')}
        </Button>
      </div>}
    </section>
    <CTA />
  </>;
}
