import {staticPageMetadata} from '../../lib/page-metadata';
import {Site} from '../../components/site';
import About from '../../features/about/About';
export const generateMetadata = staticPageMetadata('/about');
export default function Page(){return <Site><About/></Site>}