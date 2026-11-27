import {Suspense} from 'react';
import {Site} from '../../../components/site';
import {Work} from '../../../features/work/Work';
import {listProjects} from '../../../lib/server';

export const dynamic='force-dynamic';
export const metadata={title:'أعمالنا'};

export default async function Page(){
  const projects=await listProjects();
  return <Suspense><Site><Work projects={projects}/></Site></Suspense>;
}
