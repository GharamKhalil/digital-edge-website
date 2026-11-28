import {Site} from '../components/site';
import NotFoundView from '../features/errors/NotFound';

export const metadata = {title: 'الصفحة غير موجودة', description: 'الرابط المطلوب غير موجود في موقع ديجيتال إيدج.', robots: {index: false, follow: true}};

export default function NotFound() {
  return <Site><NotFoundView/></Site>;
}
