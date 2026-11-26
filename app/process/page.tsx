import {Suspense} from 'react';
import {Site} from '../../components/site';
import Process from '../../features/process/Process';
export const metadata={title:'كيف نعمل'};
export default function Page(){return <Suspense><Site><Process/></Site></Suspense>}