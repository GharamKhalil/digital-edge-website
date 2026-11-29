import {staticPageMetadata} from '../../lib/page-metadata';
import {Site} from '../../components/site';
import {Industries} from '../../features/industries/Industries';

export const generateMetadata = staticPageMetadata('/industries');

export default function Page() {
  return <Site><Industries /></Site>;
}
