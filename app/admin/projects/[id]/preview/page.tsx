import {notFound} from 'next/navigation';
import {privatePageMetadata} from '../../../../../lib/page-metadata';
import {Site} from '../../../../../components/site';
import {Admin} from '../../../../../features/admin/Admin';
import {ProjectDetail} from '../../../../../features/work/ProjectDetail';
import {isAdmin,listProjects} from '../../../../../lib/server';
import {getChatGPTUser} from '../../../../chatgpt-auth';
export const dynamic='force-dynamic';
export const generateMetadata=privatePageMetadata('admin.meta.projectPreview');
// معاينة للمالكة فقط للنسخة المحفوظة، مسودة كانت أو منشورة؛ لا تفتح المشروع للزوار.
export default async function Page({params}:{params:Promise<{id:string}>}){
  if(!await isAdmin())return <Site><Admin authorized={false} authenticated={!!await getChatGPTUser()}/></Site>;
  const {id}=await params;
  const project=(await listProjects(true)).find(item=>item.id===id);
  if(!project)notFound();
  return <Site><ProjectDetail project={project} preview/></Site>;
}
