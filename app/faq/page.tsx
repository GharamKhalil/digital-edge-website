import { Site } from '../../shared/site/Site';
import FaqPage from '../../features/faq/FaqPage';
export const metadata = { title: 'الأسئلة الشائعة', description: 'إجابات عن بدء المشروع والنطاق والتنفيذ والتسليم والدعم، مع بحث في الأسئلة.' };
export default function Page() {
  return (
    <Site>
      <FaqPage />
    </Site>
  );
}
