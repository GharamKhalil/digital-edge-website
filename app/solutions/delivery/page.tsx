import {Suspense} from 'react';
import {Site} from '../../../components/site';
import {SolutionDetail} from '../../../features/solutions/SolutionDetail';
export const metadata={title:'منصات التوصيل'};
export default function Page(){return <Suspense><Site><SolutionDetail slug="delivery"/></Site></Suspense>}
