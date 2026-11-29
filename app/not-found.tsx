import {Site} from '../components/site';
import NotFoundView from '../features/errors/NotFound';

// صفحة 404 لا تتلقى ?lang، فعنوانها باللغتين معًا؛ والمحتوى نفسه يتبع لغة الزائر.
export const metadata = {title: 'الصفحة غير موجودة · Page not found', description: 'الرابط المطلوب غير موجود في موقع ديجيتال إيدج. The page you requested does not exist on the Digital Edge website.', robots: {index: false, follow: true}};

export default function NotFound() {
  return <Site><NotFoundView/></Site>;
}
