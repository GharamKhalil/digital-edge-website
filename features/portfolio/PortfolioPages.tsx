'use client';
// Service pages (/services/<slug>), project pages (/work/<slug>) and the portfolio index,
// all generated from content/portfolio — no per-project page code.
import Link from 'next/link';
import { Check, Info, Play, Send } from 'lucide-react';
import { useState } from 'react';
import { CTA, Eyebrow, Icon, useSite } from '../../shared/site/Site';
import { InquiryForm } from '../contact/InquiryForm';
import { galleryItemsForService, portfolioServiceBySlug, portfolioServices, portfolioProjects, projectsForService } from '../../content/access';
import { platformDisclaimer, serviceScope } from '../../content/catalog/services';
import { sectorById, sectorHref } from '../../content/catalog/sectors';
import type {Project} from '../../lib/types';
import {RelatedManagedProjects} from './RelatedManagedProjects';
import type { PortfolioProject, ProjectStatus, ProjectType } from '../../content/portfolio/types';
import { ProjectPoster } from './ProjectPoster';
import { Breadcrumbs } from '../../shared/components/Breadcrumbs';

export const statusLabel: Record<ProjectStatus, [string, string]> = {
  live: ['تجربة مباشرة متاحة', 'Live demo available'],
  'in-progress': ['قيد التطوير', 'In development'],
  planned: ['ضمن خطة التنفيذ', 'On the build roadmap'],
};
export const typeLabel: Record<ProjectType, [string, string]> = {
  website: ['موقع إلكتروني', 'Website'], store: ['متجر إلكتروني', 'Online store'], 'mobile-app': ['تطبيق جوال', 'Mobile app'],
  'admin-system': ['نظام إداري', 'Management system'], 'ai-system': ['نظام ذكاء اصطناعي', 'AI system'],
};

export function ProjectActions({ project: p, compact = false }: { project: PortfolioProject; compact?: boolean }) {
  const { t, href } = useSite();
  const live = p.status === 'live' && p.demo;
  return <div className={'pf-actions ' + (compact ? 'pf-compact' : '')}>
    {live && <Link className="btn" href={href('/demos/' + p.slug)}><Play size={16} />{t('جرّب المشروع', 'Try the project')}</Link>}
    <Link className="btn secondary" href={href('/work/concepts/' + p.slug)}>{t('تفاصيل المشروع', 'Project details')}</Link>
    <Link className="pf-link" href={href(`/project-builder?reference=${p.slug}&service=${p.service}`)}><Send size={15} />{t('اطلب مشروعًا مشابهًا', 'Request a similar project')}</Link>
  </div>;
}

function StatusBadge({ status }: { status: ProjectStatus }) {
  const { t } = useSite();
  return <span className={'pf-status ' + status}><i />{t(...statusLabel[status])}</span>;
}

export function PortfolioServicePage({ slug, managedProjects=[] }: { slug: string; managedProjects?:Project[] }) {
  const s = portfolioServiceBySlug(slug)!;
  const { t, lang, href } = useSite();
  const projects = projectsForService(s.id);
  const stack = galleryItemsForService(s.id, managedProjects);
  const scope = serviceScope[s.id];
  return <div className="pf" style={{ '--svc': s.accent } as React.CSSProperties}>
    <Breadcrumbs label={t('مسار الصفحة', 'Breadcrumb')} items={[{ label: t('الرئيسية', 'Home'), href: href('/') }, { label: t('خدماتنا', 'Services'), href: href('/services') }, { label: s.name[lang] }]} />
    <section className="pf-svc-hero">
      <div className="container pf-svc-hero-grid">
        <div>
          <Eyebrow>{t('الخدمة ', 'SERVICE ') + String(s.order).padStart(2, '0') + ' / ' + String(portfolioServices.length).padStart(2, '0')}</Eyebrow>
          <h1>{s.name[lang]}</h1>
          <p className="pf-tagline">{s.tagline[lang]}</p>
          <p className="lead">{s.intro[lang]}</p>
          <div className="pf-actions">
            {stack.length > 0 && <a className="btn" href="#projects">{t('استكشف الأعمال', 'Explore the work')}</a>}
            <Link className="btn secondary" href={href('/project-builder?service=' + slug)}>{t('اطلب الخدمة', 'Request this service')}</Link>
          </div>
        </div>
        <div className="pf-svc-stack" aria-hidden="true">
          {stack.map((item, i) => <div key={item.key} className={'pf-stack-item s' + i}>{item.source === 'concept' ? <ProjectPoster project={item.project} lang={lang} /> : <img className="pf-managed-cover" src={item.project.cover} alt="" width={1600} height={1000} loading="lazy" />}</div>)}
        </div>
      </div>
    </section>

    <section className="container section pf-editorial">
      {s.problems[lang].length > 0 && <div className="pf-col">
        <Eyebrow>{t('المشكلات التي نعالجها', 'PROBLEMS WE SOLVE')}</Eyebrow>
        <ol className="pf-problems">{s.problems[lang].map((x, i) => <li key={x}><span>{String(i + 1).padStart(2, '0')}</span>{x}</li>)}</ol>
      </div>}
      <div className="pf-col">
        {s.audiences[lang].length > 0 && <><Eyebrow>{t('الفئات المستهدفة', 'WHO IT IS FOR')}</Eyebrow>
        <div className="pf-chips">{s.audiences[lang].map(x => <span key={x}>{x}</span>)}</div></>}
        <Eyebrow>{t('المميزات', 'CAPABILITIES')}</Eyebrow>
        <ul className="pf-checks">{s.features[lang].map(x => <li key={x}><Check size={17} />{x}</li>)}</ul>
      </div>
    </section>

    {/* نطاق الخدمة (المرحلة 10): ما نسلّمه، وما نتفق عليه قبل البدء، والقطاعات التي تُستخدم فيها؛ من السجل الموحد. */}
    <section className="container section pf-scope" aria-labelledby="pf-scope-title">
      <h2 id="pf-scope-title">{t('نطاق الخدمة', 'Service scope')}</h2>
      <div className="pf-scope-grid">
        <div>
          <Eyebrow>{t('ما نسلّمه', 'WHAT YOU RECEIVE')}</Eyebrow>
          <ul className="pf-checks pf-deliverables">{scope.deliverables[lang].map(x => <li key={x}><Check size={17} />{x}</li>)}</ul>
        </div>
        <div>
          <Eyebrow>{t('نتفق عليه قبل البدء', 'AGREED BEFORE WE START')}</Eyebrow>
          <ul className="pf-agreed">{scope.agreedFirst[lang].map(x => <li key={x}>{x}</li>)}</ul>
        </div>
      </div>
      {s.sectors.length > 0 && <div className="pf-used-in">
        <Eyebrow>{t('أين تُستخدم', 'WHERE IT IS USED')}</Eyebrow>
        <div className="pf-chips">{s.sectors.map(id => { const sector = sectorById(id)!; return <Link key={id} href={href(sectorHref(id))}>{sector.name[lang]}</Link>; })}</div>
      </div>}
    </section>

    {s.solutions.length > 0 && <section className="container section pf-solutions" aria-labelledby="pf-solutions-title">
      <Eyebrow>{t('حلول ضمن الخدمة', 'SOLUTIONS IN THIS SERVICE')}</Eyebrow>
      <h2 id="pf-solutions-title" className="sr-only">{t('حلول ضمن الخدمة', 'Solutions in this service')}</h2>
      <div className="pf-solution-list">{s.solutions.map(solution => <article key={solution.id} id={solution.id} className="pf-solution">
        <h3>{solution.name[lang]}</h3><p>{solution.summary[lang]}</p>
        <div className="pf-chips">{solution.modules[lang].map(x => <span key={x}>{x}</span>)}</div>
        {solution.page && <Link className="pf-link" href={href(solution.page)}>{t('تفاصيل الحل', 'Solution details')}</Link>}
      </article>)}</div>
    </section>}

    {s.platforms && <section className="container section pf-platforms" aria-labelledby="pf-platforms-title">
      <Eyebrow>{t('المنصات التي نعمل عليها', 'PLATFORMS WE WORK ON')}</Eyebrow>
      <h2 id="pf-platforms-title" className="sr-only">{t('المنصات', 'Platforms')}</h2>
      <div className="pf-chips">{s.platforms.map(platform => <span key={platform.id}>{platform.name[lang]}</span>)}</div>
      <p className="pf-note">{platformDisclaimer[lang]}</p>
    </section>}

    <section className="pf-phases-band">
      <div className="container">
        <Eyebrow dark>{t('مراحل التنفيذ', 'HOW WE DELIVER')}</Eyebrow>
        <ol className="pf-phases">{s.phases[lang].map((x, i) => <li key={x}><b>{i + 1}</b><span>{x}</span></li>)}</ol>
        {s.tech.length > 0 && <div className="pf-tech" aria-label={t('التقنيات المستخدمة', 'Technologies')}>{s.tech.map(x => <span key={x}>{x}</span>)}</div>}
      </div>
    </section>

    {projects.length === 0 && stack.length === 0 && <section id="projects" className="container section"><p className="notice pf-notice"><Info size={18} />{t('أعمال هذه الخدمة قيد التجهيز وستُضاف عند اكتمالها. يمكنك طلب الخدمة ومناقشة احتياجك مع الفريق.', 'Work for this service is being prepared and will be added when ready. You can request the service and discuss your needs with the team.')}</p></section>}
    {projects.length > 0 && <section id="projects" className="container section">
      <div className="section-heading"><div><Eyebrow>{t('نماذج تطبيقية', 'APPLIED CONCEPTS')}</Eyebrow><h2>{t('جرّب قبل أن تطلب.', 'Try before you ask.')}</h2>
        <p>{t('نماذج تطبيقية من تطوير الشركة ببيانات تجريبية، وليست أعمالًا منفذة لعملاء حقيقيين.', 'Concepts built by our team with sample data — not commissioned client work.')}</p></div></div>
      <div className="pf-project-rows">
        {projects.map((p, i) => <article key={p.id} className={'pf-project-row ' + (i % 2 ? 'flip' : '')}>
          <Link href={href('/work/concepts/' + p.slug)} className="pf-row-visual" aria-label={p.name[lang]}><ProjectPoster project={p} lang={lang} large /></Link>
          <div className="pf-row-body">
            <div className="pf-row-meta"><span>{String(p.number).padStart(2, '0')}</span><span>{t(...typeLabel[p.type])}</span><span>{p.sector[lang]}</span></div>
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
      <Eyebrow>{t('خدمات أخرى', 'OTHER SERVICES')}</Eyebrow>
      <div className="pf-service-links">{portfolioServices.filter(x => x.id !== s.id).map(x => <Link key={x.slug} href={href('/services/' + x.slug)}><Icon name={x.icon} size={17} />{x.name[lang]}</Link>)}</div>
    </section>

    <section className="section surface-section" id="contact"><div className="container pf-contact">
      <div><Eyebrow>{t('تواصل معنا', 'CONTACT US')}</Eyebrow><h2>{t('لنحوّل احتياجك إلى تجربة مشابهة.', 'Let’s shape a similar experience for you.')}</h2>
        <p>{t('اكتب فكرتك وسيراجعها الفريق. لا تُشارك بيانات حساسة.', 'Describe your idea and the team will review it. Please avoid sharing sensitive data.')}</p></div>
      <InquiryForm builder={false} />
    </div></section>
  </div>;
}

export function PortfolioProjectPage({ slug }: { slug: string }) {
  const p = portfolioProjects.find(x => x.slug === slug)!;
  const { t, lang, href } = useSite();
  const s = portfolioServiceBySlug(p.service)!;
  const siblings = projectsForService(p.service).filter(x => x.slug !== slug);
  return <div className="pf" style={{ '--svc': s.accent } as React.CSSProperties}>
    <section className="pf-project-hero">
      <div className="container pf-project-hero-grid">
        <div>
          <Link className="pf-crumb" href={href('/services/' + s.slug)}>{s.name[lang]}</Link>
          <h1>{p.name[lang]}<small dir="ltr">{lang === 'ar' ? p.name.en : p.name.ar}</small></h1>
          <p className="lead">{p.description[lang]}</p>
          <div className="pf-row-meta"><span>{t(...typeLabel[p.type])}</span><span>{p.sector[lang]}</span><span>{p.screens[lang].length} {t('واجهة', 'screens')}</span></div>
          <StatusBadge status={p.status} />
          <ProjectActions project={p} />
        </div>
        <ProjectPoster project={p} lang={lang} large />
      </div>
    </section>
    <section className="container section pf-editorial">
      <div className="pf-col"><Eyebrow>{t('المشكلة', 'THE PROBLEM')}</Eyebrow><p className="pf-statement">{p.problem[lang]}</p>
        <Eyebrow>{t('الحل', 'THE SOLUTION')}</Eyebrow><p className="pf-statement accent">{p.solution[lang]}</p></div>
      <div className="pf-col"><Eyebrow>{t('الوظائف', 'FEATURES')}</Eyebrow><ul className="pf-checks">{p.features[lang].map(x => <li key={x}><Check size={17} />{x}</li>)}</ul></div>
    </section>
    <section className="pf-phases-band"><div className="container pf-identity">
      <div><Eyebrow dark>{t('الهوية البصرية', 'VISUAL IDENTITY')}</Eyebrow><div className="pf-big-swatches">{p.identity.colors.map(c => <span key={c} style={{ background: c }}><code>{c}</code></span>)}</div><p>{p.identity.mood[lang]}</p></div>
      <div><Eyebrow dark>{t('الواجهات المبرمجة', 'PROGRAMMED SCREENS')}</Eyebrow><div className="pf-tech">{p.screens[lang].map(x => <span key={x}>{x}</span>)}</div>
        <Eyebrow dark>{t('التقنيات', 'TECHNOLOGY')}</Eyebrow><div className="pf-tech">{p.tech.map(x => <span key={x}>{x}</span>)}</div></div>
    </div></section>
    {(p.images?.length || p.video) && <section className="container section"><Eyebrow>{t('معرض المشروع', 'GALLERY')}</Eyebrow>
      <div className="pf-gallery">{p.video && <video src={p.video} muted loop playsInline controls preload="none" poster={p.images?.[0]} />}{p.images?.map(src => <img key={src} src={src} alt={p.name[lang]} loading="lazy" />)}</div></section>}
    <section className="container section">
      <p className="notice pf-notice"><Info size={18} />{p.status === 'live'
        ? t('هذا نموذج تطبيقي من تطوير الشركة ببيانات تجريبية. لا تُرسل أي مدفوعات أو رسائل أو طلبات حقيقية من داخل التجربة، وتُحفظ بياناتك التجريبية في متصفحك فقط.', 'A concept built by our team with sample data. No real payments, messages or orders are sent; demo data stays in your browser only.')
        : t('هذا المشروع مسجّل في خطة التنفيذ ولم تُطلق تجربته المباشرة بعد. يمكنك طلب مشروع مشابه ومناقشة تفاصيله مع الفريق.', 'This project is on the build roadmap and its live demo is not released yet. You can still request a similar project.')}</p>
      <Eyebrow>{t('مشاريع أخرى في الخدمة نفسها', 'MORE IN THIS SERVICE')}</Eyebrow>
      <div className="pf-siblings">{siblings.map(x => <Link key={x.id} href={href('/work/concepts/' + x.slug)} className="pf-sibling"><ProjectPoster project={x} lang={lang} /><b>{x.name[lang]}</b><StatusBadge status={x.status} /></Link>)}</div>
    </section>
    <CTA />
  </div>;
}

/** Portfolio grouped by service, used at the top of /work. `service` (من ?category) يعرض مجموعة خدمة واحدة. */
export function PortfolioIndex({ service = 'all' }: { service?: string }) {
  const { t, lang, href } = useSite();
  const [filter, setFilter] = useState<'all' | 'live'>('all');
  const groups = portfolioServices.filter(s => service === 'all' || s.id === service);
  const total = groups.reduce((sum, s) => sum + projectsForService(s.id).length, 0);
  if (!total) return null;
  return <section className="container section pf-index">
    <div className="section-heading"><div><Eyebrow>{t('معرض المشاريع التطبيقية', 'APPLIED PROJECTS')}</Eyebrow><h2>{t(total + ' نماذج تطبيقية مبنية', total + ' built applied concepts')}</h2></div>
      <div className="pills" role="group">{(['all', 'live'] as const).map(f => <button key={f} className={filter === f ? 'active' : ''} aria-pressed={filter === f} onClick={() => setFilter(f)}>{f === 'all' ? t('الكل', 'All') : t('التجارب المباشرة', 'Live demos')}</button>)}</div></div>
    {groups.map(s => {
      const list = projectsForService(s.id).filter(p => filter === 'all' || p.status === 'live');
      if (!list.length) return null;
      return <div key={s.slug} className="pf-index-group">
        <Link href={href('/services/' + s.slug)} className="pf-index-head"><span>{String(s.order).padStart(2, '0')}</span>{s.name[lang]}</Link>
        <div className="pf-siblings">{list.map(p => <Link key={p.id} href={href('/work/concepts/' + p.slug)} className="pf-sibling"><ProjectPoster project={p} lang={lang} /><b>{p.name[lang]}</b><small>{p.sector[lang]}</small><StatusBadge status={p.status} /></Link>)}</div>
      </div>;
    })}
  </section>;
}
