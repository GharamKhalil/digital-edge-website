import {Suspense} from 'react';
import {notFound} from 'next/navigation';
import {Site} from '../../../components/site';
import {ProjectDetail} from '../../../features/work/ProjectDetail';
import {PortfolioProjectPage} from '../../../features/portfolio/PortfolioPages';
import {portfolioProjectBySlug} from '../../../content/portfolio/projects';
import {listProjects} from '../../../lib/server';

export const dynamic='force-dynamic';

export default async function Page({params}:{params:Promise<{slug:string}>}){
  const {slug}=await params;
  // Portfolio registry projects first (content/portfolio), then admin/DB projects.
  if(portfolioProjectBySlug(slug))return <Suspense><Site><PortfolioProjectPage slug={slug}/></Site></Suspense>;
  const project=(await listProjects()).find(project=>project.slug===slug);
  if(!project)notFound();
  return <Suspense><Site><ProjectDetail project={project}/></Site></Suspense>;
}
