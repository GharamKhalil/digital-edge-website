import {staticPageMetadata} from '../../lib/page-metadata';
import {Site} from '../../components/site';
import { Demos } from '../../features/demos/Demos';
export const generateMetadata = staticPageMetadata('/demos');
export default function Page(){return <Site><Demos /></Site>}
