import {Suspense} from 'react';
import {Site} from '../../../components/site';
import {SolutionDetail} from '../../../features/solutions/SolutionDetail';
export const metadata={title:'الأتمتة حسب الطلب'};
export default function Page(){return <Suspense><Site><SolutionDetail slug="custom-automation"/></Site></Suspense>}
