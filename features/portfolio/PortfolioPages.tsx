'use client';
// Service pages (/services/<slug>), project pages (/work/<slug>) and the portfolio index,
// all generated from content/portfolio — no per-project page code.
import Link from 'next/link';
import { Check, Info, Play } from 'lucide-react';
import { useState } from 'react';
import { CTA, Eyebrow, Icon, useSite } from '../../shared/site/Site';
import { InquiryForm } from '../contact/InquiryForm';
import { galleryItemsForService, portfolioServiceBySlug, portfolioServices, portfolioProjects, projectsForService } from '../../content/access';
import { projectDemosEnabled } from '../../config/demo-access';
import { platformDisclaimer, serviceScope } from '../../content/catalog/services';
import { sectorById, sectorHref } from '../../content/catalog/sectors';
import { websiteExamples } from '../../content/portfolio/website-examples';
import { storeExamples } from '../../content/portfolio/store-examples';
import { systemExamples } from '../../content/portfolio/system-examples';
import { automationExamples } from '../../content/portfolio/automation-examples';
import { brandingExamples } from '../../content/portfolio/branding-examples';
import { isVisibleInWork } from '../../content/portfolio/work-visibility';
import { socialMediaExamples } from '../../content/portfolio/social-media-examples';
import { storeOperationExamples } from '../../content/portfolio/store-operation-examples';
import { mobileAppExamples } from '../../content/portfolio/mobile-app-examples';
import type {Project} from '../../lib/types';
import {RelatedManagedProjects} from './RelatedManagedProjects';
import type { PortfolioProject, ProjectStatus } from '../../content/portfolio/types';
import { ProjectPoster } from './ProjectPoster';
import { Breadcrumbs } from '../../shared/components/Breadcrumbs';
import { BrandingGallery } from './BrandingGallery';
import { SocialMediaGallery } from './SocialMediaGallery';
import { ProjectFrame, ProjectLightbox } from './ProjectFrame';

// تسميات الحالة ونوع المشروع في locales تحت portfolio.status وportfolio.projectType.

export function ProjectActions({ project: p, compact = false }: { project: PortfolioProject; compact?: boolean }) {
  const { t, href } = useSite();
  const live = p.status === 'live' && p.demo;
  if (!projectDemosEnabled) return null;
  return <div className={'pf-actions ' + (compact ? 'pf-compact' : '')}>
    {live && <Link className="btn" href={href('/demos/' + p.slug)}><Play size={16} />{t('portfolio.pages.tryProject')}</Link>}
    <Link className="btn secondary" href={href('/work/concepts/' + p.slug)}>{t('common.projectDetails')}</Link>
  </div>;
}

function StatusBadge({ status }: { status: ProjectStatus }) {
  const { messages } = useSite();
  if (!projectDemosEnabled && status === 'live') return null;
  return <span className={'pf-status ' + status}><i />{messages.portfolio.status[status]}</span>;
}

export function PortfolioServicePage({ slug, managedProjects=[] }: { slug: string; managedProjects?:Project[] }) {
  const s = portfolioServiceBySlug(slug)!;
  const { t, lang, href, messages } = useSite();
  const [selectedImage, setSelectedImage] = useState(-1);
  const projects = projectsForService(s.id);
  const stack = galleryItemsForService(s.id, managedProjects);
  const examples = s.id === 'websites' ? websiteExamples : s.id === 'ecommerce' ? storeExamples : s.id === 'mobile-apps' ? mobileAppExamples : s.id === 'business-systems' ? systemExamples : s.id === 'automation-ai' ? automationExamples : null;
  const scope = serviceScope[s.id];
  return <div className="pf" style={{ '--svc': s.accent } as React.CSSProperties}>
    <Breadcrumbs label={t('common.breadcrumb')} items={[{ label: t('common.home'), href: href('/') }, { label: t('portfolio.pages.services'), href: href('/services') }, { label: s.name[lang] }]} />
    <section className="pf-svc-hero">
      <div className="container pf-svc-hero-grid">
        <div>
          <Eyebrow>{t('portfolio.pages.service') + String(s.order).padStart(2, '0') + ' / ' + String(portfolioServices.length).padStart(2, '0')}</Eyebrow>
          <h1>{s.name[lang]}</h1>
          <p className="pf-tagline">{s.tagline[lang]}</p>
          <p className="lead">{s.intro[lang]}</p>
          <div className="pf-actions">
            {(s.id === 'design' || s.id === 'social-media' || s.id === 'store-operations' || (examples ? examples.length > 0 : stack.length > 0)) && <a className="btn" href="#projects">{t('portfolio.pages.exploreWork')}</a>}
            <Link className="btn secondary" href={href('/project-builder?service=' + slug)}>{t('portfolio.pages.requestService')}</Link>
          </div>
        </div>
        <div className="pf-svc-stack" aria-hidden="true">
          {s.id === 'design' || s.id === 'social-media' || s.id === 'store-operations' ? (s.id === 'design' ? brandingExamples : s.id === 'social-media' ? socialMediaExamples : storeOperationExamples).slice(0, 3).map((example, i) => <div key={example.id} className={'pf-stack-item s' + i}><div className="pf-website-hero-image" style={{background: example.background}}><ProjectFrame name={example.name[lang]}><img src={example.image} alt="" loading="lazy" decoding="async" /></ProjectFrame></div></div>) : examples ? examples.slice(0, 3).map((example, i) => <div key={example.id} className={'pf-stack-item s' + (s.id === 'websites' ? 2 - i : i)}><div className="pf-website-hero-image" style={{background: example.background}}><ProjectFrame name={example.name[lang]}><img src={example.image} alt="" loading="lazy" /></ProjectFrame></div></div>) : stack.map((item, i) => <div key={item.key} className={'pf-stack-item s' + i}>{item.source === 'concept' ? <ProjectPoster project={item.project} lang={lang} /> : <img className="pf-managed-cover" src={item.project.cover} alt="" width={1600} height={1000} loading="lazy" />}</div>)}
        </div>
      </div>
    </section>

    <section className="container section pf-editorial">
      {s.problems[lang].length > 0 && <div className="pf-col">
        <Eyebrow>{t('portfolio.pages.problemsSolve')}</Eyebrow>
        <ol className="pf-problems">{s.problems[lang].map((x, i) => <li key={x}><span>{String(i + 1).padStart(2, '0')}</span>{x}</li>)}</ol>
      </div>}
      <div className="pf-col">
        {s.audiences[lang].length > 0 && <><Eyebrow>{t('portfolio.pages.who')}</Eyebrow>
        <div className="pf-chips">{s.audiences[lang].map(x => <span key={x}>{x}</span>)}</div></>}
        <Eyebrow>{t('portfolio.pages.capabilities')}</Eyebrow>
        <ul className="pf-checks">{s.features[lang].map(x => <li key={x}><Check size={17} />{x}</li>)}</ul>
      </div>
    </section>

    {/* نطاق الخدمة (المرحلة 10): ما نسلّمه، وما نتفق عليه قبل البدء، والقطاعات التي تُستخدم فيها؛ من السجل الموحد. */}
    <section className="container section pf-scope" aria-labelledby="pf-scope-title">
      <h2 id="pf-scope-title">{t('portfolio.pages.serviceScope')}</h2>
      <div className="pf-scope-grid">
        <div>
          <Eyebrow>{t('portfolio.pages.whatReceive')}</Eyebrow>
          <ul className="pf-checks pf-deliverables">{scope.deliverables[lang].map(x => <li key={x}><Check size={17} />{x}</li>)}</ul>
        </div>
        <div>
          <Eyebrow>{t('portfolio.pages.agreedBeforeStart')}</Eyebrow>
          <ul className="pf-agreed">{scope.agreedFirst[lang].map(x => <li key={x}>{x}</li>)}</ul>
        </div>
      </div>
      {s.sectors.length > 0 && <div className="pf-used-in">
        <Eyebrow>{t('portfolio.pages.whereUsed')}</Eyebrow>
        <div className="pf-chips">{s.sectors.map(id => { const sector = sectorById(id)!; return <Link key={id} href={href(sectorHref(id))}>{sector.name[lang]}</Link>; })}</div>
      </div>}
    </section>

    {s.solutions.length > 0 && <section className="container section pf-solutions" aria-labelledby="pf-solutions-title">
      <Eyebrow>{t('portfolio.pages.solutionsService')}</Eyebrow>
      <h2 id="pf-solutions-title" className="sr-only">{t('portfolio.pages.solutionsService2')}</h2>
      <div className="pf-solution-list">{s.solutions.map(solution => <article key={solution.id} id={solution.id} className="pf-solution">
        <h3>{solution.name[lang]}</h3><p>{solution.summary[lang]}</p>
        <div className="pf-chips">{solution.modules[lang].map(x => <span key={x}>{x}</span>)}</div>
        {solution.page && <Link className="pf-link" href={href(solution.page)}>{t('portfolio.pages.solutionDetails')}</Link>}
      </article>)}</div>
    </section>}

    {s.platforms && <section className="container section pf-platforms" aria-labelledby="pf-platforms-title">
      <Eyebrow>{t('portfolio.pages.platformsWork')}</Eyebrow>
      <h2 id="pf-platforms-title" className="sr-only">{t('portfolio.pages.platforms')}</h2>
      <div className="pf-chips">{s.platforms.map(platform => <span key={platform.id}>{platform.name[lang]}</span>)}</div>
      <p className="pf-note">{platformDisclaimer[lang]}</p>
    </section>}

    <section className="pf-phases-band">
      <div className="container">
        <Eyebrow dark>{t('portfolio.pages.howDeliver')}</Eyebrow>
        <ol className="pf-phases">{s.phases[lang].map((x, i) => <li key={x}><b>{i + 1}</b><span>{x}</span></li>)}</ol>
        {s.tech.length > 0 && <div className="pf-tech" aria-label={t('portfolio.pages.technologies')}>{s.tech.map(x => <span key={x}>{x}</span>)}</div>}
      </div>
    </section>

    {(s.id === 'social-media' || s.id === 'store-operations') && <section id="projects" className="container section">
      <div className="section-heading"><div><Eyebrow>{t('portfolio.pages.appliedConcepts')}</Eyebrow><h2>{t('portfolio.pages.appliedProjects')}</h2><p>{t('portfolio.pages.visualExamplesNote')}</p></div></div>
      <SocialMediaGallery examples={s.id === 'social-media' ? socialMediaExamples : storeOperationExamples} />
    </section>}
    {s.id !== 'design' && s.id !== 'social-media' && s.id !== 'store-operations' && !examples && projects.length === 0 && stack.length === 0 && <section id="projects" className="container section"><p className="notice pf-notice"><Info size={18} />{t('portfolio.pages.workServiceBeingPrepared')}</p></section>}
    {s.id === 'design' ? <section id="projects" className="container section">
      <div className="section-heading"><div><Eyebrow>{t('portfolio.pages.appliedConcepts')}</Eyebrow><h2>{t('portfolio.pages.appliedProjects')}</h2>
        <p>{t('portfolio.pages.visualExamplesNote')}</p></div></div>
      <BrandingGallery />
    </section> : examples ? <section id="projects" className="container section">
      <div className="section-heading"><div><Eyebrow>{t('portfolio.pages.appliedConcepts')}</Eyebrow><h2>{t('portfolio.pages.appliedProjects')}</h2>
        <p>{t('portfolio.pages.visualExamplesNote')}</p></div></div>
      <div className="pf-project-rows pf-website-project-rows">
        {examples.map((project, i) => <article key={project.id} className={'pf-project-row pf-website-project-row ' + (s.id === 'mobile-apps' ? 'pf-mobile-project-row ' : s.id === 'business-systems' ? 'pf-system-project-row ' : s.id === 'automation-ai' ? 'pf-automation-project-row ' : '') + (i % 2 ? 'flip' : '')}>
          <button type="button" className="pf-row-visual pf-website-example-image" style={{background: project.background}} aria-label={t('work.projectGallery.enlargeImage') + project.name[lang]} onClick={event => {event.currentTarget.focus(); setSelectedImage(i);}}>
            <span className="pf-website-project-number" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
            <ProjectFrame name={project.name[lang]}>
              <img src={project.image} alt={project.name[lang]} loading="lazy" />
            </ProjectFrame>
          </button>
          <div className="pf-row-body">
            <div className="pf-row-meta"><span>{String(i + 1).padStart(2, '0')}</span><span>{messages.portfolio.projectType[s.id === 'ecommerce' ? 'store' : s.id === 'mobile-apps' ? 'mobile-app' : s.id === 'business-systems' ? 'admin-system' : s.id === 'automation-ai' ? 'ai-system' : 'website']}</span><span>{project.sector[lang]}</span></div>
            <h3>{project.name[lang]} <small dir={lang === 'ar' ? 'ltr' : 'rtl'}>{lang === 'ar' ? project.name.en : project.name.ar}</small></h3>
            <p>{project.description[lang]}</p>
            <div className="pf-swatches" aria-label={t('portfolio.pages.visualIdentity')}>{project.colors.map(color => <i key={color} role="img" aria-label={color} style={{background: color}} />)}</div>
            <ul className="pf-mini-features">{project.features[lang].map(feature => <li key={feature}>{feature}</li>)}</ul>
          </div>
        </article>)}
      </div><ProjectLightbox items={examples} index={selectedImage} onChange={setSelectedImage} />
    </section> : projects.length > 0 && <section id={s.id === 'social-media' || s.id === 'store-operations' ? undefined : 'projects'} className="container section">
      <div className="section-heading"><div><Eyebrow>{t('portfolio.pages.appliedConcepts')}</Eyebrow><h2>{t(projectDemosEnabled ? 'portfolio.pages.tryBeforeAsk' : 'portfolio.pages.appliedProjects')}</h2>
        <p>{t('portfolio.pages.conceptsBuiltTeamSample')}</p></div></div>
      <div className="pf-project-rows">
        {projects.map((p, i) => <article key={p.id} className={'pf-project-row ' + (i % 2 ? 'flip' : '')}>
          {projectDemosEnabled
            ? <Link href={href('/work/concepts/' + p.slug)} className="pf-row-visual" aria-label={p.name[lang]}><ProjectPoster project={p} lang={lang} large /></Link>
            : <div className="pf-row-visual"><ProjectPoster project={p} lang={lang} large /></div>}
          <div className="pf-row-body">
            <div className="pf-row-meta"><span>{String(p.number).padStart(2, '0')}</span><span>{messages.portfolio.projectType[p.type]}</span><span>{p.sector[lang]}</span></div>
            <h3>{p.name[lang]} <small dir="ltr">{lang === 'ar' ? p.name.en : p.name.ar}</small></h3>
            <p>{p.summary[lang]}</p>
            <div className="pf-swatches" aria-label={p.identity.mood[lang]}>{p.identity.colors.map(c => <i key={c} style={{ background: c }} />)}<small>{p.identity.mood[lang]}</small></div>
            <ul className="pf-mini-features">{p.features[lang].slice(0, 5).map(f => <li key={f}>{f}</li>)}</ul>
            <StatusBadge status={p.status} />
            <ProjectActions project={p} />
          </div>
        </article>)}
      </div>
    </section>}

    <RelatedManagedProjects slug={s.id} projects={managedProjects}/>
    <section className="container section pf-other">
      <Eyebrow>{t('portfolio.pages.otherServices')}</Eyebrow>
      <div className="pf-service-links">{portfolioServices.filter(x => x.id !== s.id).map(x => <Link key={x.slug} href={href('/services/' + x.slug)}><Icon name={x.icon} size={17} />{x.name[lang]}</Link>)}</div>
    </section>

    <section className="section surface-section" id="contact"><div className="container pf-contact">
      <div><Eyebrow>{t('portfolio.pages.contactUs')}</Eyebrow><h2>{t('common.startProject')}</h2>
        <p>{t('portfolio.pages.describeIdeaTeamReview')}</p></div>
      <InquiryForm builder={false} />
    </div></section>
  </div>;
}

export function PortfolioProjectPage({ slug }: { slug: string }) {
  const p = portfolioProjects.find(x => x.slug === slug)!;
  const { t, lang, href, messages } = useSite();
  const s = portfolioServiceBySlug(p.service)!;
  const siblings = projectsForService(p.service).filter(x => x.slug !== slug);
  return <div className="pf" style={{ '--svc': s.accent } as React.CSSProperties}>
    <section className="pf-project-hero">
      <div className="container pf-project-hero-grid">
        <div>
          <Link className="pf-crumb" href={href('/services/' + s.slug)}>{s.name[lang]}</Link>
          <h1>{p.name[lang]}<small dir="ltr">{lang === 'ar' ? p.name.en : p.name.ar}</small></h1>
          <p className="lead">{p.description[lang]}</p>
          <div className="pf-row-meta"><span>{messages.portfolio.projectType[p.type]}</span><span>{p.sector[lang]}</span><span>{p.screens[lang].length} {t('portfolio.pages.screens')}</span></div>
          <StatusBadge status={p.status} />
          <ProjectActions project={p} />
        </div>
        <ProjectPoster project={p} lang={lang} large />
      </div>
    </section>
    <section className="container section pf-editorial">
      <div className="pf-col"><Eyebrow>{t('portfolio.pages.problem')}</Eyebrow><p className="pf-statement">{p.problem[lang]}</p>
        <Eyebrow>{t('portfolio.pages.solution')}</Eyebrow><p className="pf-statement accent">{p.solution[lang]}</p></div>
      <div className="pf-col"><Eyebrow>{t('portfolio.pages.features')}</Eyebrow><ul className="pf-checks">{p.features[lang].map(x => <li key={x}><Check size={17} />{x}</li>)}</ul></div>
    </section>
    <section className="pf-phases-band"><div className="container pf-identity">
      <div><Eyebrow dark>{t('portfolio.pages.visualIdentity')}</Eyebrow><div className="pf-big-swatches">{p.identity.colors.map(c => <span key={c} style={{ background: c }}><code>{c}</code></span>)}</div><p>{p.identity.mood[lang]}</p></div>
      <div><Eyebrow dark>{t('portfolio.pages.programmedScreens')}</Eyebrow><div className="pf-tech">{p.screens[lang].map(x => <span key={x}>{x}</span>)}</div>
        <Eyebrow dark>{t('portfolio.pages.technology')}</Eyebrow><div className="pf-tech">{p.tech.map(x => <span key={x}>{x}</span>)}</div></div>
    </div></section>
    {(p.images?.length || p.video) && <section className="container section"><Eyebrow>{t('portfolio.pages.gallery')}</Eyebrow>
      <div className="pf-gallery">{p.video && <video src={p.video} muted loop playsInline controls preload="none" poster={p.images?.[0]} />}{p.images?.map(src => <img key={src} src={src} alt={p.name[lang]} loading="lazy" />)}</div></section>}
    <section className="container section">
      <p className="notice pf-notice"><Info size={18} />{p.status === 'live'
        ? t(projectDemosEnabled ? 'portfolio.pages.conceptBuiltTeamSample' : 'portfolio.pages.conceptsBuiltTeamSample')
        : t('portfolio.pages.projectBuildRoadmapLive')}</p>
      <Eyebrow>{t('portfolio.pages.moreService')}</Eyebrow>
      <div className="pf-siblings">{siblings.map(x => {
        const content = <><ProjectPoster project={x} lang={lang} /><b>{x.name[lang]}</b><StatusBadge status={x.status} /></>;
        return projectDemosEnabled ? <Link key={x.id} href={href('/work/concepts/' + x.slug)} className="pf-sibling">{content}</Link> : <div key={x.id} className="pf-sibling">{content}</div>;
      })}</div>
    </section>
    <CTA />
  </div>;
}

export const portfolioExamplesForService = (id: string) => id === 'websites' ? websiteExamples : id === 'ecommerce' ? storeExamples : id === 'mobile-apps' ? mobileAppExamples : id === 'business-systems' ? systemExamples : id === 'automation-ai' ? automationExamples : [];

/** Portfolio grouped by service, used at the top of /work. `service` (من ?category) يعرض مجموعة خدمة واحدة. */

export function PortfolioIndex({
  service = 'all',
  search = '',
  sort = 'featured',
  managedResultCount = 0,
  tools
}: {
  service?: string;
  search?: string;
  sort?: 'featured' | 'latest';
  managedResultCount?: number;
  tools?: React.ReactNode;
}) {
  const { t, lang, href, messages } = useSite();

  const [indexGallery, setIndexGallery] = useState<{items: typeof websiteExamples; index: number}>({items: [], index: -1});
  const groups = portfolioServices.filter(
    s => isVisibleInWork(s.id) && (service === 'all' || s.id === service)
  );

  const query = search.trim().toLowerCase();

  const matches = (...values: string[]) =>
    !query || values.some(
      value => value.toLowerCase().includes(query)
    );

  const results = groups.map(s => {
    const source = portfolioExamplesForService(s.id);

    const examples = source.filter(project =>
      matches(
        project.name.ar,
        project.name.en,
        project.description.ar,
        project.description.en,
        project.sector.ar,
        project.sector.en,
        ...project.features[lang]
      )
    );

    const brands = s.id === 'design' ? brandingExamples.filter(project =>
      matches(project.name.ar, project.name.en, project.description.ar, project.description.en, project.sector.ar, project.sector.en)
    ) : [];

    const list = source.length > 0 || s.id === 'design'
      ? []
      : projectsForService(s.id).filter(p =>
          matches(
            p.name.ar,
            p.name.en,
            p.summary.ar,
            p.summary.en,
            p.sector.ar,
            p.sector.en,
            ...p.features[lang]
          )
        );

    return {
      service: s,
      brands: sort === 'latest' ? [...brands].reverse() : brands,
      examples: sort === 'latest'
        ? [...examples].reverse()
        : examples,
      list: sort === 'latest'
        ? [...list].reverse()
        : list
    };
  });

  const total = results.reduce(
    (sum, group) =>
      sum + group.examples.length + group.brands.length + group.list.length,
    0
  );

  return (
    <section className="container section pf-index">

      {/* عنوان معرض المشاريع */}
      <div className="section-heading">
        <div>
          <Eyebrow>
            {t('portfolio.pages.appliedConcepts')}
          </Eyebrow>

          <h2>
            {t('portfolio.pages.appliedProjects')}
          </h2>

          <p>
            {t('portfolio.pages.visualExamplesNote')}
          </p>
        </div>
      </div>

      {/* البحث والتصنيفات والترتيب أسفل العنوان */}
      {tools}

      {/* عدد المشاريع */}
      <p className="results-count" role="status">
        {total + managedResultCount} {t('work.page.projects')}
      </p>

      {/* المشاريع الجديدة */}
      {results.map(({ service: s, examples, brands, list }, groupIndex) => {
        if (!examples.length && !brands.length && !list.length) {
          return null;
        }

        const rowOffset = results.slice(0, groupIndex).reduce((sum, group) => sum + group.examples.length + group.brands.length + group.list.length, 0);
        return (
          <div key={s.slug} className="pf-index-group">

            {brands.length > 0 && <BrandingGallery examples={brands} startIndex={rowOffset} />}

            {(examples.length > 0 || list.length > 0) && <div className="pf-project-rows pf-website-project-rows">

              {examples.map((project, i) => (
                <article
                  id={'example-' + project.id}
                  key={project.id}
                  className={
                    'pf-project-row pf-website-project-row ' +
                    (s.id === 'mobile-apps'
                      ? 'pf-mobile-project-row '
                      : s.id === 'business-systems' ? 'pf-system-project-row ' : s.id === 'automation-ai' ? 'pf-automation-project-row ' : '') +
                    ((rowOffset + brands.length + i) % 2 ? 'flip' : '')
                  }
                >

                  {/* صورة المشروع الأصلية */}
                  <button type="button"
                    className="pf-row-visual pf-website-example-image"
                    aria-label={t('work.projectGallery.enlargeImage') + project.name[lang]}
                    onClick={event => {event.currentTarget.focus(); setIndexGallery({items: examples, index: i});}}
                    style={{
                      background: project.background
                    }}
                  >
                    <span
                      className="pf-website-project-number"
                      aria-hidden="true"
                    >
                      {String(i + 1).padStart(2, '0')}
                    </span>

                    <ProjectFrame name={project.name[lang]}>
                      <img
                        src={project.image}
                        alt={project.name[lang]}
                        loading="lazy"
                      />
                    </ProjectFrame>
                  </button>

                  {/* تفاصيل المشروع */}
                  <div className="pf-row-body">

                    <div className="pf-row-meta">
                      <span>
                        {String(i + 1).padStart(2, '0')}
                      </span>

                      <span>
                        {messages.portfolio.projectType[
                          s.id === 'ecommerce'
                            ? 'store'
                            : s.id === 'mobile-apps'
                              ? 'mobile-app'
                              : s.id === 'business-systems' ? 'admin-system' : s.id === 'automation-ai' ? 'ai-system' : 'website'
                        ]}
                      </span>

                      <span>{project.sector[lang]}</span>
                    </div>

                    <h3>
                      {project.name[lang]}{' '}
                      <small
                        dir={lang === 'ar' ? 'ltr' : 'rtl'}
                      >
                        {lang === 'ar'
                          ? project.name.en
                          : project.name.ar}
                      </small>
                    </h3>

                    <p>{project.description[lang]}</p>

                    {/* الألوان الأصلية */}
                    <div
                      className="pf-swatches"
                      aria-label={
                        t('portfolio.pages.visualIdentity')
                      }
                    >
                      {project.colors.map(color => (
                        <i
                          key={color}
                          role="img"
                          aria-label={color}
                          style={{ background: color }}
                        />
                      ))}
                    </div>

                    {/* مميزات المشروع */}
                    <ul className="pf-mini-features">
                      {project.features[lang].map(feature => (
                        <li key={feature}>{feature}</li>
                      ))}
                    </ul>

                  </div>
                </article>
              ))}

              {/* مشاريع الخدمات التي لا تحتوي على صور جديدة */}
              {list.map((p, i) => (
                <article
                  key={p.id}
                  className={
                    'pf-project-row ' +
                    ((rowOffset + brands.length + examples.length + i) % 2 ? 'flip' : '')
                  }
                >
                  <div className="pf-row-visual">
                    <ProjectPoster
                      project={p}
                      lang={lang}
                      large
                    />
                  </div>

                  <div className="pf-row-body">
                    <div className="pf-row-meta">
                      <span>
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span>{s.name[lang]}</span>
                      <span>{p.sector[lang]}</span>
                    </div>

                    <h3>{p.name[lang]}</h3>
                    <p>{p.summary[lang]}</p>

                    <div className="pf-swatches">
                      {p.identity.colors.map(color => (
                        <i
                          key={color}
                          style={{ background: color }}
                        />
                      ))}
                    </div>

                    <ul className="pf-mini-features">
                      {p.features[lang].slice(0, 5).map(f => (
                        <li key={f}>{f}</li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}

            </div>}
          </div>
        );
      })}

      {/* عدم وجود نتائج */}
      {total + managedResultCount === 0 && (
        <div className="empty-state">
          <h2>{t('work.page.matchingProjects')}</h2>
        </div>
      )}

      <ProjectLightbox items={indexGallery.items} index={indexGallery.index} onChange={index => setIndexGallery(current => ({...current, index}))} />

    </section>
  );
}

