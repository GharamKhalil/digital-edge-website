'use client';
import {faqs} from '../../../content/faqs';
import {homeFaqIds} from './content';
import {useSite,Eyebrow,Button} from '../../../shared/site/Site';
import MiddleAccordion from '../middle/MiddleAccordion';
export default function FaqPreview(){const {t}=useSite();const items=homeFaqIds.map(id=>faqs.find(faq=>faq.id===id)!);return <section className="container section home-faq"><div className="faq-side"><Eyebrow>{t('الأسئلة الشائعة','FAQ')}</Eyebrow><h2>{t('قبل أن نبدأ، هذه إجاباتك','Before we start, a few answers')}</h2><div className="faq-start-card"><h3>{t('لديك فكرة؟','Have an idea?')}</h3><p>{t('لنحدّد معًا ما تحتاجه للخطوة الأولى.','Let’s define what your first step needs.')}</p><Button to="/project-builder">{t('لنبدأ مشروعك','Start your project')}</Button></div><Button to="/faq" secondary>{t('جميع الأسئلة','All questions')}</Button></div><MiddleAccordion idPrefix="home-faq" items={items.map(item=>({q:t(item.q,item.qEn),a:t(item.a,item.aEn)}))}/></section>}
