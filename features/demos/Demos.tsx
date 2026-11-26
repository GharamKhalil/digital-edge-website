// features/demos/Demos.tsx — واجهة مستقلة؛ المحتوى داخل هذا الملف والتنسيق بجانبه.
'use client';
import Link from 'next/link';
import {Play,RotateCcw} from 'lucide-react';
import {useState} from 'react';
import {useSite,PageHero,Button,CTA} from '../../components/site';
import {services} from '../../content/services';
import {DemoWidget} from './DemoWidgets';
import {demoMeta} from './demoMeta';
export function Demos(){const {t,href}=useSite();return <><PageHero label={t('مركز التجارب','THE EXPERIENCE LAB')} title={t('الشرح يصبح أوضح عندما تجرّب.','Understanding starts with trying.')} desc={t('تجارب ويب فعلية ببيانات افتراضية، تساعدك على تصور ما يمكن تطويره لنشاطك.','Working web demonstrations with sample data, designed to help you imagine your next solution.')}/><section className="container section"><div className="demo-grid">{Object.entries(demoMeta).map(([id,d])=><Link href={href('/demos/'+id)} key={id} className="demo-tile"><img src={'/assets/'+d.asset+'.webp'} alt="" loading="lazy"/><span><Play size={14}/>{t('نموذج تفاعلي','Interactive concept')}</span><h3>{t(d.ar,d.en)}</h3><p>{t(d.task,d.taskEn)}</p></Link>)}</div></section><CTA/></>}
