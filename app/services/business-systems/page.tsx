import {Suspense} from 'react';
import {Site} from '../../../components/site';
import {ServiceDetail} from '../../../features/services/ServiceDetail';
export const metadata={title:'أنظمة الأعمال'};
export default function Page(){return <Suspense><Site><ServiceDetail slug="business-systems"/></Site></Suspense>}
