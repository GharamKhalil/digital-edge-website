import {Suspense} from 'react';
import {Site} from '../../components/site';
import { Solutions } from '../../features/solutions/Solutions';
export const metadata={title:'حلول الأعمال'};
export default function Page(){return <Suspense><Site><Solutions /></Site></Suspense>}
