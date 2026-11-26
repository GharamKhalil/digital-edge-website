import {Suspense} from 'react';
import {notFound} from 'next/navigation';
import {Site} from '../../../components/site';
import {DemoPage} from '../../../features/demos/DemoPage';
import {DemoShell} from '../../../features/portfolio/DemoShell';
import {portfolioProjectBySlug} from '../../../content/portfolio/projects';
const slugs=['website','store','booking','inventory','automation','finance','content','orders','support'];
export default async function Page({params}:{params:Promise<{slug:string}>}){
  const {slug}=await params;
  const project=portfolioProjectBySlug(slug);
  // Portfolio demos run full screen in their own shell; only released (live) demos are reachable.
  if(project){if(project.status!=='live'||!project.demo)notFound();return <Suspense><DemoShell slug={slug}/></Suspense>}
  if(!slugs.includes(slug))notFound();
  return <Suspense><Site><DemoPage slug={slug}/></Site></Suspense>;
}
