import {Suspense} from 'react';
import {Site} from '../../../components/site';
import {PortfolioServicePage} from '../../../features/portfolio/PortfolioPages';
import {portfolioServiceBySlug} from '../../../content/portfolio/services';
export const metadata={title:portfolioServiceBySlug('automation-ai')!.name.ar};
export default function Page(){return <Suspense><Site><PortfolioServicePage slug="automation-ai"/></Site></Suspense>}
