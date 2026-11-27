import {Suspense} from 'react';
import {Site} from '../../../components/site';
import {ServiceDetail} from '../../../features/services/ServiceDetail';
import {RelatedManagedProjects} from '../../../features/portfolio/RelatedManagedProjects';
import {listProjectCollections} from '../../../lib/server';
export const metadata={title:'أنظمة الأعمال'};
export const dynamic='force-dynamic';
export default async function Page(){const {managed}=await listProjectCollections();return <Suspense><Site><ServiceDetail slug="business-systems"/><RelatedManagedProjects slug="business-systems" projects={managed}/></Site></Suspense>}
