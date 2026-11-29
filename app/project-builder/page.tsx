import {staticPageMetadata} from '../../lib/page-metadata';
import {Site} from '../../components/site';
import { Contact } from '../../features/contact/Contact';
export const generateMetadata = staticPageMetadata('/project-builder');
export default function Page(){return <Site><Contact builder/></Site>}
