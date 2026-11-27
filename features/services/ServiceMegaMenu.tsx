'use client';
// القائمة تعرض الخدمات الثماني بترتيبها في السجل الموحد content/catalog/services.ts.
import Link from 'next/link';
import {services} from '../../content/services';
import {useSite,Icon} from '../../shared/site/Site';
export default function ServiceMegaMenu({id,onNavigate}:{id:string;onNavigate:()=>void}){
  const {t,href}=useSite();
  return <div className="service-mega" id={id}>
    <div className="mega-heading"><strong>{t('خدمات ديجيتال إيدج','Digital Edge services')}</strong><Link href={href('/services')} onClick={onNavigate}>{t('جميع خدماتنا','All our services')}</Link></div>
    <div className="mega-grid">{services.map(service=><Link className="mega-service" href={href('/services/'+service.slug)} key={service.slug} onClick={onNavigate}>
      <Icon name={service.icon} size={22}/><div><strong>{t(service.ar,service.en)}</strong><p>{t(service.description,service.descriptionEn)}</p></div>
    </Link>)}</div>
  </div>;
}
