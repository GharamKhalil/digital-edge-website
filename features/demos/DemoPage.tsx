// features/demos/DemoPage.tsx — واجهة مستقلة؛ المحتوى داخل هذا الملف والتنسيق بجانبه.
'use client';
import Link from 'next/link';
import {Play,RotateCcw} from 'lucide-react';
import {useState} from 'react';
import {useSite,PageHero,Button,CTA} from '../../components/site';
import {services} from '../../content/services';
import {DemoWidget} from './DemoWidgets';
import {demoMeta} from './demoMeta';
export function DemoPage({slug}:{slug:string}){const {t}=useSite();const [key,setKey]=useState(0);const d=demoMeta[slug];return <><PageHero label={t('تجربة ويب / بيانات افتراضية','WEB DEMO / SAMPLE DATA')} title={t(d.ar,d.en)} desc={t(d.task,d.taskEn)}/><section className="container section demo-page"><div className="demo-toolbar"><p>{t('لا تُستخدم بيانات حقيقية، ولا تُنفّذ مدفوعات أو حجوزات فعلية.','No real data, payments or bookings are used.')}</p><button className="small-btn" onClick={()=>setKey(k=>k+1)}><RotateCcw size={15}/>{t('إعادة البداية','Reset demo')}</button></div><DemoWidget key={key} type={slug}/><div className="demo-bottom"><p>{t('هل تناسب هذه الإمكانيات مشروعك؟','Could these capabilities work for your project?')}</p><Button to={'/project-builder?reference='+slug}>{t('ناقش تجربة مشابهة','Discuss a similar experience')}</Button></div></section></>}
