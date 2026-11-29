import {staticPageMetadata} from '../../../lib/page-metadata';
import {Site} from '../../../components/site';
import {SolutionDetail} from '../../../features/solutions/SolutionDetail';
export const generateMetadata = staticPageMetadata('/solutions/manufacturing');
export default function Page(){return <Site><SolutionDetail slug="manufacturing"/></Site>}
