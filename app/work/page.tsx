
import {Site} from '../../components/site';
import {Work} from '../../features/work/Work';
import {listProjects} from '../../lib/server';

export const dynamic='force-dynamic';
export const metadata={title:'أعمالنا',description:'نماذج تطبيقية مبنية ومشاريع منشورة من ديجيتال إيدج، مصنفة حسب الخدمة، مع تجارب مباشرة حين تتوفر.'};

export default async function Page(){
  const projects=await listProjects();
  return <Site><Work projects={projects}/></Site>;
}
