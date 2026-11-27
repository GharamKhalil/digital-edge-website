import {Suspense} from 'react';
import {notFound} from 'next/navigation';
import {Site} from '../../components/site';
import {DesignSystemReference} from '../../features/design-system/DesignSystemReference';

// صفحة مرجعية داخلية لنظام التصميم: متاحة أثناء التطوير فقط، وتعيد 404 في بناء الإنتاج.
export const metadata = {title: 'نظام التصميم', robots: {index: false, follow: false}};

export default function Page() {
  if (process.env.NODE_ENV === 'production') notFound();
  return <Suspense><Site><DesignSystemReference /></Site></Suspense>;
}
