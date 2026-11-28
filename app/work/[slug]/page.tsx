import {notFound} from 'next/navigation';
import {Site} from '../../../components/site';
import {ProjectDetail} from '../../../features/work/ProjectDetail';
import {PortfolioProjectPage} from '../../../features/portfolio/PortfolioPages';
import {portfolioProjects,resolvePublicProject} from '../../../content/access';
import {listProjects} from '../../../lib/server';

export const dynamic='force-dynamic';

export default async function Page({params}:{params:Promise<{slug:string}>}){
  const {slug}=await params;
  const result=resolvePublicProject(slug,await listProjects(),portfolioProjects);
  if(!result)notFound();
  if(result.source==='portfolio')return <Site><PortfolioProjectPage slug={slug}/></Site>;
  return <Site><ProjectDetail project={result.project}/></Site>;
}
