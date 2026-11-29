import {notFound} from 'next/navigation';
import {Site} from '../../../components/site';
import {sectorById} from '../../../content/catalog/sectors';
import {IndustryDetail} from '../../../features/industries/IndustryDetail';
import {pageMetadata, type SearchParams} from '../../../lib/page-metadata';

// صفحات تفاصيل القطاعات الأربعة من سجل القطاعات؛ أي معرّف آخر يعيد 404.
export async function generateMetadata({params, searchParams}: {params: Promise<{slug: string}>; searchParams: SearchParams}) {
  const sector = sectorById((await params).slug);
  return sector ? pageMetadata({path: '/industries/' + sector.id, title: sector.name, description: sector.summary}, searchParams) : {};
}

export default async function Page({params}: {params: Promise<{slug: string}>}) {
  const sector = sectorById((await params).slug);
  if (!sector) notFound();
  return <Site><IndustryDetail id={sector.id}/></Site>;
}
