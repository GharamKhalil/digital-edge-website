// features/insights/Article.tsx — واجهة مستقلة؛ المحتوى داخل هذا الملف والتنسيق بجانبه.
'use client';

import {useSite, PageHero, CTA, Button} from '../../components/site';
import {articles} from '../../content/articles';

export function Article({slug}:{slug:string}){const {t, pick}=useSite();const a=articles.find(x=>x.slug===slug)!;return <><PageHero label={a.tag} title={pick(a.ar,a.en)} desc={pick(a.intro,a.introEn)}/><article className="container section article-body"><img src={'/assets/'+a.image+'.webp'} alt=""/>{a.sections.map(s=><section key={s[0]}><h2>{pick(s[0],s[1])}</h2><p>{pick(s[2],s[3])}</p></section>)}<Button to="/project-builder">{t('insights.article.shapeProjectBrief')}</Button></article><CTA/></>}
