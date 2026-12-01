'use client';
import {faqs} from '../../../content/faqs';
import {homeFaqIds} from './content';
import {useSite,Eyebrow,Button} from '../../../shared/site/Site';
import MiddleAccordion from '../middle/MiddleAccordion';
export default function FaqPreview(){const {t, pick}=useSite();const items=homeFaqIds.map(id=>faqs.find(faq=>faq.id===id)!);return <section className="container section home-faq"><div className="faq-side"><Eyebrow>{t('common.faq')}</Eyebrow><h2>{t('home.faqPreview.beforeStartFewAnswers')}</h2><div className="faq-start-card"><h3>{t('home.faqPreview.haveIdea')}</h3><p>{t('home.faqPreview.letSDefineWhat')}</p><Button to="/project-builder">{t('home.faqPreview.startProject')}</Button></div><Button to="/faq" secondary>{t('home.faqPreview.questions')}</Button></div><MiddleAccordion idPrefix="home-faq" items={items.map(item=>({q:pick(item.q,item.qEn),a:pick(item.a,item.aEn)}))}/></section>}
