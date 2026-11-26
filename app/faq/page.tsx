import { Suspense } from 'react';
import { Site } from '../../shared/site/Site';
import FaqPage from '../../features/faq/FaqPage';
export const metadata = { title: 'الأسئلة الشائعة' };
export default function Page() {
  return <Suspense>
    <Site>
      <FaqPage />
    </Site>
  </Suspense>;
}
