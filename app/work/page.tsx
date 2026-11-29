import {staticPageMetadata} from '../../lib/page-metadata';

import {Site} from '../../components/site';
import {Work} from '../../features/work/Work';
import {listProjects} from '../../lib/server';

export const dynamic='force-dynamic';
export const generateMetadata = staticPageMetadata('/work');

export default async function Page(){
  const projects=await listProjects();
  return <Site><Work projects={projects}/></Site>;
}
