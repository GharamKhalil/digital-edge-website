'use client';
import {strengths} from './content';
import {Icon,SectionHeading,useSite} from '../../../shared/site/Site';
export default function WhyEdge(){const {t, pick}=useSite();return <section className="home-why section"><div className="container"><SectionHeading label={t('home.whyEdge.whyDigitalEdge')} title={t('home.whyEdge.clearerCollaborationConsideredSteps')} desc={t('home.whyEdge.whatMattersDuringDelivery')}/><div className="why-grid">{strengths.map((item,index)=><article key={item.en}><div className="why-top"><Icon name={item.icon}/><span aria-hidden="true">0{index+1}</span></div><h3>{pick(item.ar,item.en)}</h3><p>{pick(item.desc,item.descEn)}</p></article>)}</div></div></section>}
