// features/solutions/Solutions.tsx — واجهة مستقلة؛ المحتوى داخل هذا الملف والتنسيق بجانبه.
'use client';
import Link from 'next/link';
import {useState} from 'react';
import {Check,ArrowUpLeft} from 'lucide-react';
import {useSite,PageHero,SectionHeading,CTA,Button,Eyebrow} from '../../components/site';
import {solutions} from '../../content/services';
import {DemoWidget} from '../demos/DemoWidgets';

export function Solutions(){const {t,href}=useSite();return <><PageHero label={t('حلول الأعمال','BUSINESS SOLUTIONS')} title={t('نفهم نشاطك. نبني حوله.','Your business. Your way of working.')} desc={t('حلول مصمّمة حول عملياتك ومستخدميك، تبدأ بما تحتاجه اليوم وتتوسع وفق خطة واضحة.','Solutions shaped around your operations and users, starting with today’s needs and a clear path forward.')} asset="systems"/><section className="section container"><div className="solution-grid">{solutions.map((s,i)=><Link href={href('/solutions/'+s.slug)} key={s.slug} className="solution-card"><div className="solution-image"><img src={'/assets/'+s.asset+'.webp'} alt="" loading="lazy"/></div><small>0{i+1} / {t('تطوير حسب الطلب','CUSTOM DEVELOPMENT')}</small><h2>{t(s.ar,s.en)}</h2><p>{t(s.desc,s.descEn)}</p><div className="tags">{(t('ar','en')==='ar'?s.modules:s.modulesEn).map(m=><span key={m}>{m}</span>)}</div><span className="card-link">{t('استكشف الحل','Explore solution')}<ArrowUpLeft size={17}/></span></Link>)}</div></section><CTA/></>}
