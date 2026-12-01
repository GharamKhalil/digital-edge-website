import {Site} from '../components/site';
import NotFoundView from '../features/errors/NotFound';
import {translate} from '../shared/site/messages';

// صفحة 404 لا تتلقى ?lang، فعنوانها باللغتين معًا؛ والمحتوى نفسه يتبع لغة الزائر.
export const metadata = {title: translate('ar', 'errors.notFound.metaTitle') + ' · ' + translate('en', 'errors.notFound.metaTitle'), description: translate('ar', 'errors.notFound.metaDescription') + ' ' + translate('en', 'errors.notFound.metaDescription'), robots: {index: false, follow: true}};

export default function NotFound() {
  return <Site><NotFoundView/></Site>;
}
