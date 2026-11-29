import {staticPageMetadata} from '../../lib/page-metadata';
import {Site} from '../../components/site';
import Process from '../../features/process/Process';
export const generateMetadata = staticPageMetadata('/process');
export default function Page(){return <Site><Process/></Site>}