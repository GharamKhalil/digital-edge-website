import {Suspense} from 'react';
import {notFound} from 'next/navigation';
import {Site} from '../../../../components/site';
import {ProjectDetail} from '../../../../features/work/ProjectDetail';
import {sampleProjects} from '../../../../content/projects';

// يبقى نموذج العينة متاحًا إذا استخدم مشروع منشور رابطَه القديم.
export default async function Page({params}:{params:Promise<{slug:string}>}){
  const {slug}=await params;
  const project=sampleProjects.find(item=>item.slug===slug&&item.published&&!item.archived);
  if(!project)notFound();
  return <Suspense><Site><ProjectDetail project={project}/></Site></Suspense>;
}
