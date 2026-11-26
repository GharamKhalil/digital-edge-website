'use client';
// القائمة تستخدم الأسماء والأوصاف نفسها الموجودة في صفحات الخدمات.
import Link from 'next/link';
import {services} from '../../content/services';
import {useSite,Icon} from '../../shared/site/Site';
export const menuServiceSlugs=['websites','mobile-apps','ecommerce','business-systems','design','social-media','store-operations','automation-ai'];
export default function ServiceMegaMenu({id,onNavigate}:{id:string;onNavigate:()=>void}){
  const {t,href}=useSite();
  const core=menuServiceSlugs.map(slug=>services.find(service=>service.slug===slug)!);
  return <div className="service-mega" id={id}>
    <div className="mega-heading"><strong>{t('خدمات ديجيتال إيدج','Digital Edge services')}</strong><Link href={href('/services')} onClick={onNavigate}>{t('جميع خدماتنا','All our services')}</Link></div>
    <div className="mega-grid">{core.map(service=><Link className="mega-service" href={href('/services/'+service.slug)} key={service.slug} onClick={onNavigate}>
      <Icon name={service.icon} size={22}/><div><strong>{t(service.ar,service.en)}</strong><p>{t(service.description,service.descriptionEn)}</p></div>
    </Link>)}</div>
    <div className="mega-additional">{services.filter(service=>!menuServiceSlugs.includes(service.slug)).map(service=><Link key={service.slug} href={href('/services/'+service.slug)} onClick={onNavigate}>{t(service.ar,service.en)}</Link>)}</div>
  </div>;
}
