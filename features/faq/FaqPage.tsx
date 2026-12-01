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
  const { t, pick } = useSite();
  const [query, setQuery] = useState('');
  const needle = normalize(query);
  const matches = (item: typeof faqs[number]) => !needle || normalize(pick(item.q, item.qEn) + ' ' + pick(item.a, item.aEn)).includes(needle);
  const visible = faqs.filter(matches);
  return <>
    <PageHero label={t('common.faq')} title={t('faq.page.clearStartingPointProject')} desc={t('faq.page.answersAboutScopeDelivery')} />
    <div className="container section faq-page">
      <div className="faq-tools">
        <label className="search-field faq-search">
          <Search size={17} aria-hidden="true" />
          <span className="sr-only">{t('faq.page.searchQuestions')}</span>
          <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder={t('faq.page.searchQuestions')} />
        </label>
        <p className="faq-count" role="status">{needle ? t(visible.length === 1 ? 'faq.page.resultOne' : 'faq.page.resultMany', {count: visible.length}) : t('faq.page.questions', {length: faqs.length})}</p>
        <nav className="faq-categories" aria-label={t('faq.page.questionCategories')}>
          {faqCategories.filter(category => visible.some(item => item.category === category.id)).map(category => <a key={category.id} href={'#faq-' + category.id}>
            {pick(category.ar, category.en)}
          </a>)}
        </nav>
      </div>
      <div>
        {faqCategories.map(category => {
          const items = visible.filter(item => item.category === category.id);
          if (!items.length) return null;
          return <section className="faq-category" id={'faq-' + category.id} key={category.id}>
            <h2>{pick(category.ar, category.en)}</h2>
            <Faq items={items.map(item => ({ q: pick(item.q, item.qEn), a: pick(item.a, item.aEn) }))} />
          </section>;
        })}
        {!visible.length && <div className="empty-state faq-empty">
          <Search size={32} aria-hidden="true" />
          <h2>{t('faq.page.questionsMatchSearch')}</h2>
          <p>{t('faq.page.tryAnotherWordAsk')}</p>
          <button type="button" className="small-btn" onClick={() => setQuery('')}>{t('faq.page.clearSearch')}</button>
          <Button to="/contact" secondary>{t('common.contactUs')}</Button>
        </div>}
      </div>
    </div>
    <CTA />
  </>;
}
