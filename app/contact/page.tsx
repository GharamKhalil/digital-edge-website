import {Suspense} from 'react';
import {Site} from '../../components/site';
import { Contact } from '../../features/contact/Contact';
export const metadata={title:'تواصل معنا'};
export default function Page(){return <Suspense><Site><Contact /></Site></Suspense>}
