// features/solutions/SolutionDetail.tsx — واجهة مستقلة؛ المحتوى داخل هذا الملف والتنسيق بجانبه.
'use client';

import {useState} from 'react';
import {Check} from 'lucide-react';
import {useSite, PageHero, SectionHeading, CTA, Button} from '../../components/site';
import {solutions} from '../../content/services';
import {DemoWidget} from '../demos/DemoWidgets';

export function SolutionDetail({slug}:{slug:string}){const {t, pick,lang}=useSite();const s=solutions.find(x=>x.slug===slug)!;const [module,setModule]=useState(0);return <><PageHero label={t('solutions.solutionDetail.solutionsCustomDevelopment')} title={pick(s.ar,s.en)} desc={pick(s.desc,s.descEn)} asset={s.asset}/><section className="container section"><SectionHeading label={t('solutions.solutionDetail.connectedModules')} title={t('solutions.solutionDetail.startWhatNeedGrow')} desc={t('solutions.solutionDetail.finalScopeDefinedAfter')}/><div className="module-tabs">{(lang==='ar'?s.modules:s.modulesEn).map((m,i)=><button className={module===i?'active':''} key={m} onClick={()=>setModule(i)}><span>0{i+1}</span>{m}</button>)}</div><div className="module-description"><Check/><div><h3>{(lang==='ar'?s.modules:s.modulesEn)[module]}</h3><p>{t('solutions.solutionDetail.dedicatedInterfaceModuleS')}</p></div></div><Button to={'/project-builder?solution='+slug}>{t('solutions.solutionDetail.discussSolution')}</Button></section><section className="section surface-section"><div className="container"><SectionHeading label={t('solutions.solutionDetail.exploreWorkflow')} title={t('solutions.solutionDetail.scenarioTry')} desc={t('solutions.solutionDetail.illustrativeSampleCompleteReady')}/><DemoWidget type={s.demo}/></div></section><CTA/></>}
