import {Suspense} from 'react';
import {Site} from '../../../shared/site/Site';
import {ServiceDetail} from '../../../features/services/ServiceDetail';
import {RelatedManagedProjects} from '../../../features/portfolio/RelatedManagedProjects';
import {listProjectCollections} from '../../../lib/server';
export const metadata={title:'تصميم UI/UX والهوية البصرية'};
export const dynamic='force-dynamic';
export default async function Page(){const {managed}=await listProjectCollections();return <Suspense><Site><ServiceDetail slug="design"/><RelatedManagedProjects slug="design" projects={managed}/></Site></Suspense>}
