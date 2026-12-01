import {notFound} from 'next/navigation';
import {privatePageMetadata} from '../../lib/page-metadata';
import {Site} from '../../components/site';
import {DesignSystemReference} from '../../features/design-system/DesignSystemReference';

// صفحة مرجعية داخلية لنظام التصميم: متاحة أثناء التطوير فقط، وتعيد 404 في بناء الإنتاج.
export const generateMetadata = privatePageMetadata('designSystem.meta.title');

export default function Page() {
  if (process.env.NODE_ENV === 'production') notFound();
  return <Site><DesignSystemReference /></Site>;
}
