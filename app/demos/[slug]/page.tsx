import {Suspense} from 'react';
import {translate} from '../../../shared/site/messages';
import {notFound} from 'next/navigation';
import {Site} from '../../../components/site';
import {DemoPage} from '../../../features/demos/DemoPage';
import {DemoShell} from '../../../features/portfolio/DemoShell';
import {portfolioProjectBySlug} from '../../../content/portfolio/projects';
import {demoMeta} from '../../../features/demos/demoMeta';
import {pageMetadata,type SearchParams} from '../../../lib/page-metadata';
import {projectDemosEnabled} from '../../../config/demo-access';
const slugs=['website','store','booking','inventory','automation','finance','content','orders','support'];

export async function generateMetadata({params,searchParams}:{params:Promise<{slug:string}>;searchParams:SearchParams}){
  const {slug}=await params;
  const project=portfolioProjectBySlug(slug);
  if(project?.status==='live'&&project.demo)return pageMetadata({path:'/demos/'+slug,title:{ar:translate('ar','demos.meta.interactiveDemo',{name:project.name.ar}),en:translate('en','demos.meta.interactiveDemo',{name:project.name.en})},description:project.summary,image:project.images?.[0]},searchParams);
  const demo=slugs.includes(slug)?demoMeta[slug]:undefined;
  return demo?pageMetadata({path:'/demos/'+slug,title:{ar:demo.ar,en:demo.en},description:{ar:translate('ar','demos.meta.sampleData',{task:demo.task}),en:translate('en','demos.meta.sampleData',{task:demo.taskEn})}},searchParams):{};
}
export default async function Page({params}:{params:Promise<{slug:string}>}){
  if(!projectDemosEnabled)notFound();
  const {slug}=await params;
  const project=portfolioProjectBySlug(slug);
  // Portfolio demos run full screen in their own shell; only released (live) demos are reachable.
  if(project){if(project.status!=='live'||!project.demo)notFound();return <Suspense><DemoShell slug={slug}/></Suspense>}
  if(!slugs.includes(slug))notFound();
  return <Site><DemoPage slug={slug}/></Site>;
}
