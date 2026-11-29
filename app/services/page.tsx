import {staticPageMetadata} from '../../lib/page-metadata';
import {Site} from '../../components/site';
import { Services } from '../../features/services/Services';
export const generateMetadata = staticPageMetadata('/services');
export default function Page(){return <Site><Services /></Site>}
