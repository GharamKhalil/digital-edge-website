import {staticPageMetadata} from '../../../lib/page-metadata';
import {Site} from '../../../components/site';
import {SolutionDetail} from '../../../features/solutions/SolutionDetail';
export const generateMetadata = staticPageMetadata('/solutions/logistics');
export default function Page(){return <Site><SolutionDetail slug="logistics"/></Site>}
