import {Suspense} from 'react';
import {notFound} from 'next/navigation';
import {Site} from '../../../components/site';
import {PortfolioServicePage} from '../../../features/portfolio/PortfolioPages';
import {serviceBySlug} from '../../../content/catalog/services';
import {listProjectCollections} from '../../../lib/server';

// قالب واحد لصفحات الخدمات الثماني، من السجل الموحد. الروابط القديمة (مثل /services/accounting) تُحوَّل في next.config.ts.
export const dynamic='force-dynamic';

export async function generateMetadata({params}:{params:Promise<{slug:string}>}){
  const service=serviceBySlug((await params).slug);
  return service?{title:service.name.ar,description:service.summary.ar}:{};
}

export default async function Page({params}:{params:Promise<{slug:string}>}){
  const service=serviceBySlug((await params).slug);
  if(!service)notFound();
  const {managed}=await listProjectCollections();
  return <Suspense><Site><PortfolioServicePage slug={service.slug} managedProjects={managed}/></Site></Suspense>;
}
