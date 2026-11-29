import {notFound} from 'next/navigation';
import {Site} from '../../../../components/site';
import {ProjectDetail} from '../../../../features/work/ProjectDetail';
import {sampleProjects} from '../../../../content/projects';

import {pageMetadata,type SearchParams} from '../../../../lib/page-metadata';
import {managedProjectSeo} from '../../../../lib/seo';

const findSample=(slug:string)=>sampleProjects.find(item=>item.slug===slug&&item.published&&!item.archived);

export async function generateMetadata({params,searchParams}:{params:Promise<{slug:string}>;searchParams:SearchParams}){
  const project=findSample((await params).slug);
  return project?pageMetadata({path:'/work/samples/'+project.slug,...managedProjectSeo(project)},searchParams):{};
}

// يبقى نموذج العينة متاحًا إذا استخدم مشروع منشور رابطَه القديم.
export default async function Page({params}:{params:Promise<{slug:string}>}){
  const {slug}=await params;
  const project=findSample(slug);
  if(!project)notFound();
  return <Site><ProjectDetail project={project}/></Site>;
}
