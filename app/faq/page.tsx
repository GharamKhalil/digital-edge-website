import {staticPageMetadata} from '../../lib/page-metadata';
import { Site } from '../../shared/site/Site';
import FaqPage from '../../features/faq/FaqPage';
export const generateMetadata = staticPageMetadata('/faq');
export default function Page() {
  return (
    <Site>
      <FaqPage />
    </Site>
  );
}
