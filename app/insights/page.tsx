import {Suspense} from 'react';
import {Site} from '../../components/site';
import { Insights } from '../../features/insights/Insights';
export const metadata={title:'المعرفة'};
export default function Page(){return <Suspense><Site><Insights /></Site></Suspense>}
