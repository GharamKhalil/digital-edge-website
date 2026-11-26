// features/insights/Insights.tsx — واجهة مستقلة؛ المحتوى داخل هذا الملف والتنسيق بجانبه.
'use client';
import Link from 'next/link';
import {useSite,PageHero,CTA,Button,Eyebrow} from '../../components/site';
import {articles} from '../../content/articles';

export function Insights(){const {t,href}=useSite();return <><PageHero label={t('المعرفة','INSIGHTS')} title={t('قرارات أوضح قبل التنفيذ.','Better questions. Clearer decisions.')} desc={t('أدلة مختصرة تساعدك على ترتيب احتياجك وفهم خياراتك الرقمية.','Short practical guides to shape your needs and understand your digital options.')}/><section className="container section"><div className="three-grid">{articles.map(a=><Link className="article-card" href={href('/insights/'+a.slug)} key={a.slug}><img src={'/assets/'+a.image+'.webp'} alt=""/><small>{a.tag}</small><h2>{t(a.ar,a.en)}</h2><p>{t(a.intro,a.introEn)}</p><span className="card-link">{t('اقرأ الدليل ↖','Read the guide ↗')}</span></Link>)}</div></section><CTA/></>}
