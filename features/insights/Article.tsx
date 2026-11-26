// features/insights/Article.tsx — واجهة مستقلة؛ المحتوى داخل هذا الملف والتنسيق بجانبه.
'use client';
import Link from 'next/link';
import {useSite,PageHero,CTA,Button,Eyebrow} from '../../components/site';
import {articles} from '../../content/articles';

export function Article({slug}:{slug:string}){const {t}=useSite();const a=articles.find(x=>x.slug===slug)!;return <><PageHero label={a.tag} title={t(a.ar,a.en)} desc={t(a.intro,a.introEn)}/><article className="container section article-body"><img src={'/assets/'+a.image+'.webp'} alt=""/>{a.sections.map(s=><section key={s[0]}><h2>{t(s[0],s[1])}</h2><p>{t(s[2],s[3])}</p></section>)}<Button to="/project-builder">{t('رتّب تصور مشروعك','Shape your project brief')}</Button></article><CTA/></>}
