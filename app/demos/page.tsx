import {Suspense} from 'react';
import {Site} from '../../components/site';
import { Demos } from '../../features/demos/Demos';
export const metadata={title:'جرّب المشاريع'};
export default function Page(){return <Suspense><Site><Demos /></Site></Suspense>}
