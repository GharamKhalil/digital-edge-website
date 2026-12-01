// features/demos/DemoPage.tsx — واجهة مستقلة؛ المحتوى داخل هذا الملف والتنسيق بجانبه.
'use client';

import {RotateCcw} from 'lucide-react';
import {useState} from 'react';
import {useSite, PageHero, Button} from '../../components/site';

import {DemoWidget} from './DemoWidgets';
import {demoMeta} from './demoMeta';
export function DemoPage({slug}:{slug:string}){const {t, pick}=useSite();const [key,setKey]=useState(0);const d=demoMeta[slug];return <><PageHero label={t('demos.demoPage.webDemoSampleData')} title={pick(d.ar,d.en)} desc={pick(d.task,d.taskEn)}/><section className="container section demo-page"><div className="demo-toolbar"><p>{t('demos.demoPage.realDataPaymentsBookings')}</p><button className="small-btn" onClick={()=>setKey(k=>k+1)}><RotateCcw size={15}/>{t('demos.demoPage.resetDemo')}</button></div><DemoWidget key={key} type={slug}/><div className="demo-bottom"><p>{t('demos.demoPage.couldTheseCapabilitiesWork')}</p><Button to={'/project-builder?reference='+slug}>{t('demos.demoPage.discussSimilarExperience')}</Button></div></section></>}
