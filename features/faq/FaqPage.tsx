'use client';
// الأسئلة مصنفة في content/faqs.ts؛ details يدعم لوحة المفاتيح دون اعتماد إضافي.
// المرحلة 08: بحث في الأسئلة والإجابات باللغة الحالية، مع رسالة واضحة عند عدم وجود نتائج.
import { useState } from 'react';
import { Search } from 'lucide-react';
import { faqCategories, faqs } from '../../content/faqs';
import { useSite, PageHero, Faq, CTA, Button } from '../../shared/site/Site';
import './FaqPage.css';

/** يطابق البحث دون حساسية لحالة الأحرف أو التشكيل العربي. */
function normalize(text: string) {
  return text.toLocaleLowerCase().replace(/[ً-ْـ]/g, '').trim();
}

export default function FaqPage() {
  const { t } = useSite();
  const [query, setQuery] = useState('');
  const needle = normalize(query);
  const matches = (item: typeof faqs[number]) => !needle || normalize(t(item.q, item.qEn) + ' ' + t(item.a, item.aEn)).includes(needle);
  const visible = faqs.filter(matches);
  return <>
    <PageHero label={t('الأسئلة الشائعة', 'FAQ')} title={t('كل ما يساعدك على بداية واضحة', 'A clear starting point for your project')} desc={t('إجابات عن النطاق والتنفيذ والتسليم والدعم. التفاصيل الملزمة تحدد في اتفاق المشروع.', 'Answers about scope, delivery and support. Project-specific commitments are defined in the agreement.')} />
    <div className="container section faq-page">
      <div className="faq-tools">
        <label className="search-field faq-search">
          <Search size={17} aria-hidden="true" />
          <span className="sr-only">{t('ابحث في الأسئلة', 'Search the questions')}</span>
          <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder={t('ابحث في الأسئلة', 'Search the questions')} />
        </label>
        <p className="faq-count" role="status">{needle ? t(visible.length + ' نتيجة', visible.length + (visible.length === 1 ? ' result' : ' results')) : t(faqs.length + ' سؤالًا', faqs.length + ' questions')}</p>
        <nav className="faq-categories" aria-label={t('تصنيفات الأسئلة', 'Question categories')}>
          {faqCategories.filter(category => visible.some(item => item.category === category.id)).map(category => <a key={category.id} href={'#faq-' + category.id}>
            {t(category.ar, category.en)}
          </a>)}
        </nav>
      </div>
      <div>
        {faqCategories.map(category => {
          const items = visible.filter(item => item.category === category.id);
          if (!items.length) return null;
          return <section className="faq-category" id={'faq-' + category.id} key={category.id}>
            <h2>{t(category.ar, category.en)}</h2>
            <Faq items={items.map(item => ({ q: t(item.q, item.qEn), a: t(item.a, item.aEn) }))} />
          </section>;
        })}
        {!visible.length && <div className="empty-state faq-empty">
          <Search size={32} aria-hidden="true" />
          <h2>{t('لا توجد أسئلة تطابق بحثك', 'No questions match your search')}</h2>
          <p>{t('جرّب كلمة أخرى، أو اسألنا مباشرة وسنجيبك.', 'Try another word, or ask us directly and we’ll answer.')}</p>
          <button type="button" className="small-btn" onClick={() => setQuery('')}>{t('مسح البحث', 'Clear search')}</button>
          <Button to="/contact" secondary>{t('تواصل معنا', 'Contact us')}</Button>
        </div>}
      </div>
    </div>
    <CTA />
  </>;
}
