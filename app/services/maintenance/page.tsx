import {Suspense} from 'react';
import {Site} from '../../../components/site';
import {ServiceDetail} from '../../../features/services/ServiceDetail';
export const metadata={title:'الدعم والصيانة'};
export default function Page(){return <Suspense><Site><ServiceDetail slug="maintenance"/></Site></Suspense>}
