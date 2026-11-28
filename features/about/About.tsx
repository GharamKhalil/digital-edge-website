'use client';
// نبذة الشركة والتعاون والتنفيذ؛ تفاصيل المراحل في content/workflow.ts.
import { Check } from 'lucide-react';
import { company } from '../../config/company';
import { workflow } from '../../content/workflow';
import { useSite, PageHero, SectionHeading, Button, CTA } from '../../shared/site/Site';
export default function About() {
  const { t } = useSite();
  return <>
    <PageHero label={t('من نحن', 'ABOUT US')} title={t('شريكك في بناء الخطوة الرقمية القادمة', 'Your partner for the next digital step')} desc={t('نجمع التصميم والتطوير والأتمتة والتشغيل حول هدف واحد: حل يناسب عملك ومستخدميك.', 'Design, development, automation and operations shaped around one goal: a solution that fits your business and its users.')} />
    <section className="container section about-intro">
      <div>
        <h2>
          {t('نفهم مشروعك، ثم نبني حوله', 'Understand first. Build around your needs.')}
        </h2>
        <p>
          {t('نطوّر المواقع والمتاجر والتطبيقات وأنظمة الأعمال، ونقدّم خدمات التصميم والتسويق والتشغيل الرقمي. يبدأ تعاوننا بنقاش الاحتياج والأولويات وما هو متاح من محتوى وأنظمة.', 'We build websites, stores, applications and business systems, alongside design, marketing and digital operations. We start by discussing needs, priorities and your existing content and systems.')}
        </p>
      </div>
      <div>
        <p>
          {t('نشكّل فريق التنفيذ بحسب متطلبات المشروع، مع إدارة موحّدة للتواصل والمتابعة والتسليم. نعمل عن بُعد باجتماعات ومراجعات واضحة، دون أن نفصل العميل عن القرارات التي تخص مشروعه.', 'We bring together specialists according to project requirements, with unified communication and delivery management. Remote meetings and clear reviews keep you involved in the decisions that shape your project.')}
        </p>
        <a className="text-link" href={company.parentUrl} target="_blank" rel="noreferrer">
          {t('زيارة موقع الشركة الأم', 'Visit our parent company')}
        </a>
      </div>
    </section>
    {/* المرحلة 08: الرؤية والرسالة والقيم. صياغة من رسائل الموقع القائمة دون وعود جديدة؛ تراجعها المالكة في المرحلة 10. */}
    <section className="container section about-purpose" aria-labelledby="about-purpose-title">
      <h2 id="about-purpose-title" className="sr-only">{t('رؤيتنا ورسالتنا وقيمنا', 'Our vision, mission and values')}</h2>
      <div className="about-purpose-statements">
        <article>
          <h3>{t('رؤيتنا', 'Our vision')}</h3>
          <p>{t('أن تدير كل منشأة نخدمها عملها وتعرض قيمتها رقميًا بوضوح.', 'Every organisation we serve runs its work and shows its value digitally, with clarity.')}</p>
        </article>
        <article>
          <h3>{t('رسالتنا', 'Our mission')}</h3>
          <p>{t('نصمم ونطور ونشغّل حلولًا رقمية مفهومة وقابلة للنمو، تبدأ من احتياج حقيقي وتُسلَّم بنطاق واضح.', 'We design, build and run digital solutions that are easy to understand and ready to grow, starting from a real need and delivered with a clear scope.')}</p>
        </article>
      </div>
      <div className="about-values">
        <h3>{t('قيمنا', 'Our values')}</h3>
        <ul>
          {[['الوضوح', 'Clarity', 'نطاق ومسؤوليات مكتوبة قبل البدء.', 'Scope and responsibilities written down before work starts.'], ['الصدق', 'Honesty', 'لا نعد بما لا نستطيع تقديمه.', 'We do not promise what we cannot deliver.'], ['الإتقان', 'Craft', 'عناية بتفاصيل التجربة والأداء.', 'Care for the details of experience and performance.'], ['الشراكة', 'Partnership', 'نعمل معك ونراجع التقدم معًا.', 'We work with you and review progress together.']].map(([ar, en, desc, descEn]) => <li key={en}>
            <strong>{t(ar, en)}</strong>
            <span>{t(desc, descEn)}</span>
          </li>)}
        </ul>
      </div>
    </section>
    <section className="section surface-section">
      <div className="container">
        <SectionHeading label={t('أسلوب التعاون', 'HOW WE COLLABORATE')} title={t('وضوح في كل مرحلة', 'Clarity at every stage')} />
        <div className="about-principles">
          {[['فهم الاحتياج', 'Understand the need', 'نتفق على المشكلة والمستخدمين والأهداف قبل اقتراح التنفيذ.', 'Agree on the problem, users and goals before proposing implementation.'], ['تنفيذ منظم', 'Organized execution', 'نحدد النطاق والمسؤوليات ونراجع المستجدات والملاحظات على مراحل.', 'Define scope and responsibilities, then review progress and feedback in stages.'], ['تسليم واضح', 'Clear handover', 'نرتب الملفات والصلاحيات والوثائق والتدريب بحسب الاتفاق.', 'Prepare files, access, documentation and training as agreed.']].map(([ar, en, desc, descEn]) => <article key={en}>
            <Check size={22} />
            <h3>
              {t(ar, en)}
            </h3>
            <p>
              {t(desc, descEn)}
            </p>
          </article>)}
        </div>
      </div>
    </section>
    <section className="container section" id="process">
      <SectionHeading label={t('طريقة التنفيذ', 'OUR PROCESS')} title={t('من الفكرة إلى تسليم يمكن مراجعته', 'From idea to a reviewable handover')} />
      <ol className="about-process">
        {workflow.map((stage, index) => <li key={stage.en}>
          <span className="step-number">0{index + 1}</span>
          <div>
            <h3>
              {t(stage.ar, stage.en)}
            </h3>
            <p>
              {t(stage.desc, stage.descEn)}
            </p>
          </div>
          <div className="about-deliverable">
            <small>
              {t('ما تستلمه', 'WHAT YOU RECEIVE')}
            </small>
            <strong>
              {t(stage.deliver, stage.deliverEn)}
            </strong>
          </div>
        </li>)}
      </ol>
      <p className="about-scope-note">
        {t('التكلفة والمدة والملكية والاشتراكات وخيارات الدعم تحدد في العرض والعقد. التغييرات خارج النطاق تُراجع قبل اعتمادها.', 'Cost, timing, ownership, subscriptions and support are defined in the proposal and agreement. Scope changes are reviewed before approval.')}
      </p>
      <Button to="/process" secondary>
        {t('تفاصيل إضافية عن مراحل العمل', 'More about the delivery stages')}
      </Button>
    </section>
    <CTA />
  </>;
}
