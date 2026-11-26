import {Suspense} from 'react';
import {Site} from '../../../components/site';
import {SolutionDetail} from '../../../features/solutions/SolutionDetail';
export const metadata={title:'الحلول المالية'};
export default function Page(){return <Suspense><Site><SolutionDetail slug="finance"/></Site></Suspense>}
