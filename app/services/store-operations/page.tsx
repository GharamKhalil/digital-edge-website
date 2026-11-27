import {Suspense} from 'react';
import {Site} from '../../../components/site';
import {PortfolioServicePage} from '../../../features/portfolio/PortfolioPages';
import {portfolioServiceBySlug} from '../../../content/access';
import {listProjectCollections} from '../../../lib/server';
export const metadata={title:portfolioServiceBySlug('store-operations')!.name.ar};
export const dynamic='force-dynamic';
export default async function Page(){const {managed}=await listProjectCollections();return <Suspense><Site><PortfolioServicePage slug="store-operations" managedProjects={managed}/></Site></Suspense>}
