import { Site } from '../../shared/site/Site';
import FaqPage from '../../features/faq/FaqPage';
export const metadata = { title: 'الأسئلة الشائعة' };
export default function Page() {
  return (
    <Site>
      <FaqPage />
    </Site>
  );
}
