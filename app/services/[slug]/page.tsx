import {notFound} from 'next/navigation';
import {Site} from '../../../components/site';
import {PortfolioServicePage} from '../../../features/portfolio/PortfolioPages';
import {serviceBySlug} from '../../../content/catalog/services';
import {listProjectCollections} from '../../../lib/server';
import {pageMetadata,type SearchParams} from '../../../lib/page-metadata';

// قالب واحد لصفحات الخدمات الثماني، من السجل الموحد. الروابط القديمة (مثل /services/accounting) تُحوَّل في next.config.ts.
export const dynamic='force-dynamic';

export async function generateMetadata({params,searchParams}:{params:Promise<{slug:string}>;searchParams:SearchParams}){
  const service=serviceBySlug((await params).slug);
  return service?pageMetadata({path:'/services/'+service.slug,title:service.name,description:service.summary,image:'/assets/'+service.asset+'.webp'},searchParams):{};
}

export default async function Page({params}:{params:Promise<{slug:string}>}){
  const service=serviceBySlug((await params).slug);
  if(!service)notFound();
  const {managed}=await listProjectCollections();
  return <Site><PortfolioServicePage slug={service.slug} managedProjects={managed}/></Site>;
}
