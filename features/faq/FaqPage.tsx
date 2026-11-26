'use client';
// الأسئلة مصنفة في content/faqs.ts؛ details يدعم لوحة المفاتيح دون اعتماد إضافي.
import { faqCategories, faqs } from '../../content/faqs';
import { useSite, PageHero, Faq, CTA } from '../../shared/site/Site';
import './FaqPage.css';
export default function FaqPage() {
  const { t } = useSite();
  return <>
    <PageHero label={t('الأسئلة الشائعة', 'FAQ')} title={t('كل ما يساعدك على بداية واضحة', 'A clear starting point for your project')} desc={t('إجابات عن النطاق والتنفيذ والتسليم والدعم. التفاصيل الملزمة تحدد في اتفاق المشروع.', 'Answers about scope, delivery and support. Project-specific commitments are defined in the agreement.')} />
    <div className="container section faq-page">
      <nav className="faq-categories" aria-label={t('تصنيفات الأسئلة', 'Question categories')}>
        {faqCategories.map(category => <a key={category.id} href={'#faq-' + category.id}>
          {t(category.ar, category.en)}
        </a>)}
      </nav>
      <div>
        {faqCategories.map(category => <section className="faq-category" id={'faq-' + category.id} key={category.id}>
          <h2>
            {t(category.ar, category.en)}
          </h2>
          <Faq items={faqs.filter(item => item.category === category.id).map(item => ({ q: t(item.q, item.qEn), a: t(item.a, item.aEn) }))} />
        </section>)}
      </div>
    </div>
    <CTA />
  </>;
}
