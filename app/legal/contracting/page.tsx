import {staticPageMetadata} from '../../../lib/page-metadata';
import {Site} from '../../../components/site';
import Legal from '../../../features/legal/Legal';
export const generateMetadata = staticPageMetadata('/legal/contracting', {index: false});
export default function Page(){return <Site><Legal slug="contracting"/></Site>}