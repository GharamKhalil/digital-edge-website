'use client';
import {strengths} from './content';
import {Icon,SectionHeading,useSite} from '../../../shared/site/Site';
export default function WhyEdge(){const {t}=useSite();return <section className="home-why section"><div className="container"><SectionHeading label={t('لماذا ديجيتال إيدج؟','WHY DIGITAL EDGE?')} title={t('تعاون أوضح. خطوات مدروسة.','Clearer collaboration. Considered steps.')} desc={t('ما يهمّك أثناء التنفيذ وما تحتاجه بعد التسليم.','What matters during delivery, and what you need afterward.')}/><div className="why-grid">{strengths.map((item,index)=><article key={item.en}><div className="why-top"><Icon name={item.icon}/><span aria-hidden="true">0{index+1}</span></div><h3>{t(item.ar,item.en)}</h3><p>{t(item.desc,item.descEn)}</p></article>)}</div></div></section>}
