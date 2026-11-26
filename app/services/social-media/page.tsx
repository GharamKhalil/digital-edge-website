import {Suspense} from 'react';
import {Site} from '../../../components/site';
import {PortfolioServicePage} from '../../../features/portfolio/PortfolioPages';
import {portfolioServiceBySlug} from '../../../content/portfolio/services';
export const metadata={title:portfolioServiceBySlug('social-media')!.name.ar};
export default function Page(){return <Suspense><Site><PortfolioServicePage slug="social-media"/></Site></Suspense>}
