import {Suspense} from 'react';
import {Site} from '../../../components/site';
import Legal from '../../../features/legal/Legal';
export default function Page(){return <Suspense><Site><Legal slug="contracting"/></Site></Suspense>}