import {Suspense} from 'react';
import {notFound} from 'next/navigation';
import {Site} from '../../../../components/site';
import {PortfolioProjectPage} from '../../../../features/portfolio/PortfolioPages';
import {portfolioProjectBySlug} from '../../../../content/access';

// يبقى النموذج التجريبي متاحًا حتى لو استُخدم رابطه السابق لمشروع منشور.
export default async function Page({params}:{params:Promise<{slug:string}>}){
  const {slug}=await params;
  if(!portfolioProjectBySlug(slug))notFound();
  return <Suspense><Site><PortfolioProjectPage slug={slug}/></Site></Suspense>;
}
