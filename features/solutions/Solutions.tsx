// features/solutions/Solutions.tsx — واجهة مستقلة؛ المحتوى داخل هذا الملف والتنسيق بجانبه.
'use client';
import Link from 'next/link';

import {ArrowUpLeft} from 'lucide-react';
import {useSite, PageHero, CTA} from '../../components/site';
import {solutions} from '../../content/services';

export function Solutions(){const {t, pick,lang,href}=useSite();return <><PageHero label={t('solutions.page.businessSolutions')} title={t('solutions.page.businessWayWorking')} desc={t('solutions.page.solutionsShapedAroundOperations')} asset="systems"/><section className="section container"><div className="solution-grid">{solutions.map((s,i)=><Link href={href('/solutions/'+s.slug)} key={s.slug} className="solution-card"><div className="solution-image"><img src={'/assets/'+s.asset+'.webp'} alt="" loading="lazy"/></div><small>0{i+1} / {t('solutions.page.customDevelopment')}</small><h2>{pick(s.ar,s.en)}</h2><p>{pick(s.desc,s.descEn)}</p><div className="tags">{(lang==='ar'?s.modules:s.modulesEn).map(m=><span key={m}>{m}</span>)}</div><span className="card-link">{t('solutions.page.exploreSolution')}<ArrowUpLeft size={17}/></span></Link>)}</div></section><CTA/></>}
