import {Suspense} from 'react';
import {Site} from '../../../components/site';
import {PortfolioServicePage} from '../../../features/portfolio/PortfolioPages';
import {portfolioServiceBySlug} from '../../../content/portfolio/services';
export const metadata={title:portfolioServiceBySlug('accounting')!.name.ar};
export default function Page(){return <Suspense><Site><PortfolioServicePage slug="accounting"/></Site></Suspense>}
