// features/demos/Demos.tsx — واجهة مستقلة؛ المحتوى داخل هذا الملف والتنسيق بجانبه.
'use client';
import Link from 'next/link';
import {Play} from 'lucide-react';

import {useSite, PageHero, CTA} from '../../components/site';

import {demoMeta} from './demoMeta';
export function Demos(){const {t, pick,href}=useSite();return <><PageHero label={t('demos.page.experienceLab')} title={t('demos.page.understandingStartsTrying')} desc={t('demos.page.workingWebDemonstrationsSample')}/><section className="container section"><div className="demo-grid">{Object.entries(demoMeta).map(([id,d])=><Link href={href('/demos/'+id)} key={id} className="demo-tile"><img src={'/assets/'+d.asset+'.webp'} alt="" loading="lazy"/><span><Play size={14}/>{t('demos.page.interactiveConcept')}</span><h3>{pick(d.ar,d.en)}</h3><p>{pick(d.task,d.taskEn)}</p></Link>)}</div></section><CTA/></>}
