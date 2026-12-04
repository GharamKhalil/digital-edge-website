'use client';
// الفئات من service-groups، والمخرجات من services؛ لا ننسخ بيانات الخدمات.
import Link from 'next/link';
import { Check } from 'lucide-react';
import { serviceGroups } from '../../content/service-groups';
import { services, solutions } from '../../content/services';
import { serviceSupport } from '../../content/catalog/services';
import { projectDemosEnabled } from '../../config/demo-access';
import { useSite, PageHero, SectionHeading, Icon, Button, CTA } from '../../shared/site/Site';
export function Services() {
  const { t, pick, lang, href } = useSite();
  return <>
    <PageHero label={t('services.page.services')} title={t('services.page.digitalServicesNextStep')} desc={t('services.page.designDevelopmentOperationsShaped')} />
    <div className="container section services-overview">
      <nav className="service-category-nav" aria-label={t('services.page.serviceCategories')}>
        {serviceGroups.map(group => <a key={group.id} href={'#' + group.id}>
          {pick(group.ar, group.en)}
        </a>)}
        <a href="#support">{pick(serviceSupport.name.ar, serviceSupport.name.en)}</a>
      </nav>
      <div>
        {serviceGroups.map(group => <section className="service-group" id={group.id} key={group.id}>
          <div className="service-group-heading">
            <Icon name={group.icon} size={28} />
            <div>
              <h2>
                {pick(group.ar, group.en)}
              </h2>
              <p>
                {pick(group.desc, group.descEn)}
              </p>
            </div>
          </div>
          {services.filter(service => group.services.includes(service.slug)).map(service => <article className="service-offering" key={service.slug}>
            <div>
              <h3>
                {pick(service.ar, service.en)}
              </h3>
              <p>
                {pick(service.description, service.descriptionEn)}
              </p>
            </div>
            <div>
              <h4>
                {t('services.page.deliverablesCoverage')}
              </h4>
              <ul>
                {(lang === 'ar' ? service.features : service.featuresEn).map(feature => <li key={feature}>
                  <Check size={16} />
                  {feature}
                </li>)}
              </ul>
              <div className="service-offering-actions">
                <Button to={'/services/' + service.slug} secondary>
                  {t('services.page.details')}
                </Button>
                {projectDemosEnabled && <Button to={'/demos/' + service.demo} secondary>
                  {t('services.page.tryConcept')}
                </Button>}
              </div>
            </div>
          </article>)}
        </section>)}
        {/* الصيانة والدعم مشتركة بين الخدمات؛ الرابط القديم /services/maintenance يحوَّل إلى هنا. */}
        <section className="service-group" id="support">
          <div className="service-group-heading">
            <Icon name={serviceSupport.icon} size={28} />
            <div>
              <h2>{pick(serviceSupport.name.ar, serviceSupport.name.en)}</h2>
              <p>{pick(serviceSupport.summary.ar, serviceSupport.summary.en)}</p>
            </div>
          </div>
          <article className="service-offering">
            <div><h3>{pick(serviceSupport.heading.ar, serviceSupport.heading.en)}</h3></div>
            <div><ul>{serviceSupport.features[lang].map(feature => <li key={feature}><Check size={16} />{feature}</li>)}</ul></div>
          </article>
        </section>
      </div>
    </div>
    <section className="section surface-section">
      <div className="container">
        <SectionHeading label={t('services.page.solutionsSector')} title={t('services.page.builtAroundHowWork')} desc={t('services.page.reviewWorkflowsUsersIntegrations')} />
        <div className="sector-links">
          {solutions.map(solution => <Link key={solution.slug} href={href('/solutions/' + solution.slug)}>
            <h3>
              {pick(solution.ar, solution.en)}
            </h3>
            <p>
              {pick(solution.desc, solution.descEn)}
            </p>
            <span>
              {t('services.page.exploreSolution')}
            </span>
          </Link>)}
        </div>
      </div>
    </section>
    <CTA />
  </>;
}
