import {Suspense} from 'react';
import {Site} from '../../../components/site';
import {SolutionDetail} from '../../../features/solutions/SolutionDetail';
export const metadata={title:'حلول النقل والشحن'};
export default function Page(){return <Suspense><Site><SolutionDetail slug="logistics"/></Site></Suspense>}
