import {staticPageMetadata} from '../../lib/page-metadata';
import {Site} from '../../components/site';
import { Solutions } from '../../features/solutions/Solutions';
export const generateMetadata = staticPageMetadata('/solutions');
export default function Page(){return <Site><Solutions /></Site>}
