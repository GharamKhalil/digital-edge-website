import {staticPageMetadata} from '../../lib/page-metadata';
import {Site} from '../../components/site';
import { Insights } from '../../features/insights/Insights';
export const generateMetadata = staticPageMetadata('/insights');
export default function Page(){return <Site><Insights /></Site>}
