import {Suspense} from 'react';
import {notFound} from 'next/navigation';
import {Site} from '../../../components/site';
import {DemoPage} from '../../../features/demos/DemoPage';
import {DemoShell} from '../../../features/portfolio/DemoShell';
import {portfolioProjectBySlug} from '../../../content/portfolio/projects';
import {demoMeta} from '../../../features/demos/demoMeta';
import {pageMetadata,type SearchParams} from '../../../lib/page-metadata';
const slugs=['website','store','booking','inventory','automation','finance','content','orders','support'];

export async function generateMetadata({params,searchParams}:{params:Promise<{slug:string}>;searchParams:SearchParams}){
  const {slug}=await params;
  const project=portfolioProjectBySlug(slug);
  if(project?.status==='live'&&project.demo)return pageMetadata({path:'/demos/'+slug,title:{ar:project.name.ar+' — تجربة تفاعلية',en:project.name.en+' — interactive demo'},description:project.summary,image:project.images?.[0]},searchParams);
  const demo=slugs.includes(slug)?demoMeta[slug]:undefined;
  return demo?pageMetadata({path:'/demos/'+slug,title:{ar:demo.ar,en:demo.en},description:{ar:demo.task+' تجربة توضيحية ببيانات افتراضية.',en:demo.taskEn+' An illustrative demo with sample data.'}},searchParams):{};
}
export default async function Page({params}:{params:Promise<{slug:string}>}){
  const {slug}=await params;
  const project=portfolioProjectBySlug(slug);
  // Portfolio demos run full screen in their own shell; only released (live) demos are reachable.
  if(project){if(project.status!=='live'||!project.demo)notFound();return <Suspense><DemoShell slug={slug}/></Suspense>}
  if(!slugs.includes(slug))notFound();
  return <Site><DemoPage slug={slug}/></Site>;
}
