'use client';
// الفئات من service-groups، والمخرجات من services؛ لا ننسخ بيانات الخدمات.
import Link from 'next/link';
import { Check } from 'lucide-react';
import { serviceGroups } from '../../content/service-groups';
import { services, solutions } from '../../content/services';
import { serviceSupport } from '../../content/catalog/services';
import { useSite, PageHero, SectionHeading, Icon, Button, CTA } from '../../shared/site/Site';
export function Services() {
  const { t, href } = useSite();
  return <>
    <PageHero label={t('خدماتنا', 'OUR SERVICES')} title={t('خدمات رقمية تناسب مرحلة مشروعك', 'Digital services for your next step')} desc={t('نصمم ونطوّر ونشغّل بحسب احتياجك. كل خدمة تحدد بمخرجات ونطاق واضح؛ النماذج المعروضة للتوضيح وليست منتجات جاهزة.', 'Design, development and operations shaped around your needs. Every service has an agreed scope; demos illustrate possibilities and are not ready-made products.')} />
    <div className="container section services-overview">
      <nav className="service-category-nav" aria-label={t('فئات الخدمات', 'Service categories')}>
        {serviceGroups.map(group => <a key={group.id} href={'#' + group.id}>
          {t(group.ar, group.en)}
        </a>)}
        <a href="#support">{t(serviceSupport.name.ar, serviceSupport.name.en)}</a>
      </nav>
      <div>
        {serviceGroups.map(group => <section className="service-group" id={group.id} key={group.id}>
          <div className="service-group-heading">
            <Icon name={group.icon} size={28} />
            <div>
              <h2>
                {t(group.ar, group.en)}
              </h2>
              <p>
                {t(group.desc, group.descEn)}
              </p>
            </div>
          </div>
          {services.filter(service => group.services.includes(service.slug)).map(service => <article className="service-offering" key={service.slug}>
            <div>
              <h3>
                {t(service.ar, service.en)}
              </h3>
              <p>
                {t(service.description, service.descriptionEn)}
              </p>
            </div>
            <div>
              <h4>
                {t('المخرجات ونطاق الخدمة', 'Deliverables & coverage')}
              </h4>
              <ul>
                {(t('ar', 'en') === 'ar' ? service.features : service.featuresEn).map(feature => <li key={feature}>
                  <Check size={16} />
                  {feature}
                </li>)}
              </ul>
              <div className="service-offering-actions">
                <Button to={'/services/' + service.slug} secondary>
                  {t('التفاصيل', 'Details')}
                </Button>
                <Button to={'/demos/' + service.demo} secondary>
                  {t('جرّب نموذجًا', 'Try a concept')}
                </Button>
              </div>
            </div>
          </article>)}
        </section>)}
        {/* الصيانة والدعم مشتركة بين الخدمات؛ الرابط القديم /services/maintenance يحوَّل إلى هنا. */}
        <section className="service-group" id="support">
          <div className="service-group-heading">
            <Icon name={serviceSupport.icon} size={28} />
            <div>
              <h2>{t(serviceSupport.name.ar, serviceSupport.name.en)}</h2>
              <p>{t(serviceSupport.summary.ar, serviceSupport.summary.en)}</p>
            </div>
          </div>
          <article className="service-offering">
            <div><h3>{t(serviceSupport.heading.ar, serviceSupport.heading.en)}</h3></div>
            <div><ul>{(t('ar', 'en') === 'ar' ? serviceSupport.features.ar : serviceSupport.features.en).map(feature => <li key={feature}><Check size={16} />{feature}</li>)}</ul></div>
          </article>
        </section>
      </div>
    </div>
    <section className="section surface-section">
      <div className="container">
        <SectionHeading label={t('حلول حسب النشاط', 'SOLUTIONS BY SECTOR')} title={t('نبني حول طريقة عملك', 'Built around how you work')} desc={t('نراجع الإجراءات والمستخدمين والتكاملات، ثم نحدد الوحدات المناسبة للنشاط.', 'We review workflows, users and integrations, then define the modules your business needs.')} />
        <div className="sector-links">
          {solutions.map(solution => <Link key={solution.slug} href={href('/solutions/' + solution.slug)}>
            <h3>
              {t(solution.ar, solution.en)}
            </h3>
            <p>
              {t(solution.desc, solution.descEn)}
            </p>
            <span>
              {t('استكشف الحل ←', 'Explore solution →')}
            </span>
          </Link>)}
        </div>
      </div>
    </section>
    <CTA />
  </>;
}
