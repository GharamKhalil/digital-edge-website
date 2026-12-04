// features/demos/Demos.tsx — واجهة مستقلة؛ المحتوى داخل هذا الملف والتنسيق بجانبه.
'use client';
import Link from 'next/link';
import {Play} from 'lucide-react';

import {useSite, PageHero, CTA} from '../../components/site';

import {demoMeta} from './demoMeta';
import {projectDemosEnabled} from '../../config/demo-access';
export function Demos(){
  const {t, pick,href}=useSite();
  return <>
    {projectDemosEnabled
      ? <PageHero label={t('demos.page.experienceLab')} title={t('demos.page.understandingStartsTrying')} desc={t('demos.page.workingWebDemonstrationsSample')}/>
      : <PageHero label={t('portfolio.pages.appliedConcepts')} title={t('portfolio.pages.appliedConcepts')} desc={t('portfolio.pages.conceptsBuiltTeamSample')}/>}
    <section className="container section"><div className="demo-grid">{Object.entries(demoMeta).map(([id,d])=>projectDemosEnabled
      ? <Link href={href('/demos/'+id)} key={id} className="demo-tile"><img src={'/assets/'+d.asset+'.webp'} alt="" loading="lazy"/><span><Play size={14}/>{t('demos.page.interactiveConcept')}</span><h3>{pick(d.ar,d.en)}</h3><p>{pick(d.task,d.taskEn)}</p></Link>
      : <article key={id} className="demo-tile"><img src={'/assets/'+d.asset+'.webp'} alt="" loading="lazy"/><h3>{pick(d.ar,d.en)}</h3></article>)}</div></section><CTA/>
  </>;
}
