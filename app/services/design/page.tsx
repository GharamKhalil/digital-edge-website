import {Suspense} from 'react';
import {Site} from '../../../shared/site/Site';
import {ServiceDetail} from '../../../features/services/ServiceDetail';
export const metadata={title:'تصميم UI/UX والهوية البصرية'};
export default function Page(){return <Suspense><Site><ServiceDetail slug="design"/></Site></Suspense>}
