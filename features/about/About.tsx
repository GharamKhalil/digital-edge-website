'use client';
// نبذة الشركة والتعاون والتنفيذ؛ تفاصيل المراحل في content/workflow.ts.
import { Check } from 'lucide-react';
import { company } from '../../config/company';
import { workflow } from '../../content/workflow';
import { useSite, PageHero, SectionHeading, Button, CTA } from '../../shared/site/Site';
export default function About() {
  const { t, pick, messages } = useSite();
  return <>
    <PageHero label={t('about.page.aboutUs')} title={t('about.page.partnerNextDigitalStep')} desc={t('about.page.designDevelopmentAutomationOperations')} />
    <section className="container section about-intro">
      <div>
        <h2>
          {t('about.page.understandFirstBuildAround')}
        </h2>
        <p>
          {t('about.page.buildWebsitesStoresApplications')}
        </p>
      </div>
      <div>
        <p>
          {t('about.page.bringTogetherSpecialistsAccording')}
        </p>
        <a className="text-link" href={company.parentUrl} target="_blank" rel="noreferrer">
          {t('about.page.visitParentCompany')}
        </a>
      </div>
    </section>
    {/* المرحلة 08: الرؤية والرسالة والقيم. صياغة من رسائل الموقع القائمة دون وعود جديدة؛ تراجعها المالكة في المرحلة 10. */}
    <section className="container section about-purpose" aria-labelledby="about-purpose-title">
      <h2 id="about-purpose-title" className="sr-only">{t('about.page.visionMissionValues')}</h2>
      <div className="about-purpose-statements">
        <article>
          <h3>{t('about.page.vision')}</h3>
          <p>{t('about.page.everyOrganisationServeRuns')}</p>
        </article>
        <article>
          <h3>{t('about.page.mission')}</h3>
          <p>{t('about.page.designBuildRunDigital')}</p>
        </article>
      </div>
      <div className="about-values">
        <h3>{t('about.page.values')}</h3>
        <ul>
          {messages.about.page.valuesList.map(({title, text}) => <li key={title}>
            <strong>{title}</strong>
            <span>{text}</span>
          </li>)}
        </ul>
      </div>
    </section>
    <section className="section surface-section">
      <div className="container">
        <SectionHeading label={t('about.page.howCollaborate')} title={t('about.page.clarityEveryStage')} />
        <div className="about-principles">
          {messages.about.page.principles.map(({title, text}) => <article key={title}>
            <Check size={22} />
            <h3>
              {title}
            </h3>
            <p>
              {text}
            </p>
          </article>)}
        </div>
      </div>
    </section>
    <section className="container section" id="process">
      <SectionHeading label={t('about.page.process')} title={t('about.page.ideaReviewableHandover')} />
      <ol className="about-process">
        {workflow.map((stage, index) => <li key={stage.en}>
          <span className="step-number">0{index + 1}</span>
          <div>
            <h3>
              {pick(stage.ar, stage.en)}
            </h3>
            <p>
              {pick(stage.desc, stage.descEn)}
            </p>
          </div>
          <div className="about-deliverable">
            <small>
              {t('about.page.whatReceive')}
            </small>
            <strong>
              {pick(stage.deliver, stage.deliverEn)}
            </strong>
          </div>
        </li>)}
      </ol>
      <p className="about-scope-note">
        {t('about.page.costTimingOwnershipSubscriptions')}
      </p>
      <Button to="/process" secondary>
        {t('about.page.moreAboutDeliveryStages')}
      </Button>
    </section>
    <CTA />
  </>;
}
