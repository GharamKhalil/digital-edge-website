'use client';
// BusinessSolutions: المكون والتفاعل الخاص بالقسم. التنسيق في BusinessSolutions.css
import Link from 'next/link';
import {useSite,SectionHeading,Arrow} from '../../../shared/site/Site';
import {solutions} from '../../../content/services';
export default function BusinessSolutions(){
const {t,href}=useSite();
return (<section className="container section studio-solutions">
<SectionHeading label={t('05 / حلول الأعمال','05 / BUSINESS SOLUTIONS')} title={t('لكل نشاط، تفاصيل نفهمها.','Different businesses. Thoughtful solutions.')} action={{text:t('استكشف الحلول','Explore solutions'),url:'/solutions'}}/>
<div className="sector-editorial">{solutions.map((s,i)=>
<Link key={s.slug} href={href('/solutions/'+s.slug)}>
<span>0{i+1}</span>
<h3>{t(s.ar,s.en)}</h3>
<p>{t(s.desc,s.descEn)}</p>
<Arrow/>
</Link>)}</div>
</section>);
}
