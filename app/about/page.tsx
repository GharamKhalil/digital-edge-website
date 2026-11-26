import {Suspense} from 'react';
import {Site} from '../../components/site';
import About from '../../features/about/About';
export const metadata={title:'عن الشركة'};
export default function Page(){return <Suspense><Site><About/></Site></Suspense>}