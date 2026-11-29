import {notFound,permanentRedirect} from 'next/navigation';
import {Site} from '../../../components/site';
import {ProjectDetail} from '../../../features/work/ProjectDetail';
import {PortfolioProjectPage} from '../../../features/portfolio/PortfolioPages';
import {portfolioProjects,resolvePublicProject} from '../../../content/access';
import {listProjects} from '../../../lib/server';

import {pageMetadata,type SearchParams} from '../../../lib/page-metadata';
import {languageFrom,localizedPath,managedProjectSeo} from '../../../lib/seo';

export const dynamic='force-dynamic';

export async function generateMetadata({params,searchParams}:{params:Promise<{slug:string}>;searchParams:SearchParams}){
  const {slug}=await params;
  const result=resolvePublicProject(slug,await listProjects(),portfolioProjects);
  if(!result)return {};
  const fields=result.source==='portfolio'?{title:result.project.name,description:result.project.summary,image:result.project.images?.[0]}:managedProjectSeo(result.project);
  return pageMetadata({path:'/work/'+slug,...fields},searchParams);
}

export default async function Page({params,searchParams}:{params:Promise<{slug:string}>;searchParams:SearchParams}){
  const {slug}=await params;
  const published=await listProjects();
  const result=resolvePublicProject(slug,published,portfolioProjects);
  if(!result){
    // رابط سابق لمشروع منشور: تحويل دائم إلى رابطه الحالي مع إبقاء اللغة.
    const moved=published.find(project=>project.previousSlugs?.includes(slug));
    if(moved)permanentRedirect(localizedPath('/work/'+moved.slug,languageFrom(await searchParams)));
    notFound();
  }
  if(result.source==='portfolio')return <Site><PortfolioProjectPage slug={slug}/></Site>;
  return <Site><ProjectDetail project={result.project}/></Site>;
}
