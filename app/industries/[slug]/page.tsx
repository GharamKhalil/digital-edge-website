import {notFound} from 'next/navigation';
import {Site} from '../../../components/site';
import {sectorById} from '../../../content/catalog/sectors';
import {IndustryDetail} from '../../../features/industries/IndustryDetail';

// صفحات تفاصيل القطاعات الأربعة من سجل القطاعات؛ أي معرّف آخر يعيد 404.
export async function generateMetadata({params}: {params: Promise<{slug: string}>}) {
  const sector = sectorById((await params).slug);
  return sector ? {title: sector.name.ar, description: sector.summary.ar} : {};
}

export default async function Page({params}: {params: Promise<{slug: string}>}) {
  const sector = sectorById((await params).slug);
  if (!sector) notFound();
  return <Site><IndustryDetail id={sector.id}/></Site>;
}
