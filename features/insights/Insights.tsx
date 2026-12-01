// features/insights/Insights.tsx — واجهة مستقلة؛ المحتوى داخل هذا الملف والتنسيق بجانبه.
'use client';
import Link from 'next/link';
import {useSite, PageHero, CTA} from '../../components/site';
import {articles} from '../../content/articles';

export function Insights(){const {t, pick,href}=useSite();return <><PageHero label={t('insights.page.insights')} title={t('insights.page.betterQuestionsClearerDecisions')} desc={t('insights.page.shortPracticalGuidesShape')}/><section className="container section"><div className="three-grid">{articles.map(a=><Link className="article-card" href={href('/insights/'+a.slug)} key={a.slug}><img src={'/assets/'+a.image+'.webp'} alt=""/><small>{a.tag}</small><h2>{pick(a.ar,a.en)}</h2><p>{pick(a.intro,a.introEn)}</p><span className="card-link">{t('insights.page.readGuide')}</span></Link>)}</div></section><CTA/></>}
