import {staticPageMetadata} from '../../../lib/page-metadata';
import {Site} from '../../../components/site';
import Legal from '../../../features/legal/Legal';
export const generateMetadata = staticPageMetadata('/legal/terms', {index: false});
export default function Page(){return <Site><Legal slug="terms"/></Site>}