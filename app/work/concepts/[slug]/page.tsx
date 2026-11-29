import {notFound} from 'next/navigation';
import {Site} from '../../../../components/site';
import {PortfolioProjectPage} from '../../../../features/portfolio/PortfolioPages';
import {portfolioProjectBySlug} from '../../../../content/access';

import {pageMetadata,type SearchParams} from '../../../../lib/page-metadata';

export async function generateMetadata({params,searchParams}:{params:Promise<{slug:string}>;searchParams:SearchParams}){
  const project=portfolioProjectBySlug((await params).slug);
  return project?pageMetadata({path:'/work/concepts/'+project.slug,title:project.name,description:project.summary,image:project.images?.[0]},searchParams):{};
}

// يبقى النموذج التجريبي متاحًا حتى لو استُخدم رابطه السابق لمشروع منشور.
export default async function Page({params}:{params:Promise<{slug:string}>}){
  const {slug}=await params;
  if(!portfolioProjectBySlug(slug))notFound();
  return <Site><PortfolioProjectPage slug={slug}/></Site>;
}
