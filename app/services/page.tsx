import {Suspense} from 'react';
import {Site} from '../../components/site';
import { Services } from '../../features/services/Services';
export const metadata={title:'خدماتنا'};
export default function Page(){return <Suspense><Site><Services /></Site></Suspense>}
