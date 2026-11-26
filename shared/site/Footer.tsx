'use client';
import Link from 'next/link';
import {brand} from '../../config/brand';
import {company} from '../../config/company';
import {contact,contactLinks,httpsUrl,registrationQr} from '../../config/contact';
import {footerContent} from '../../config/footer';
import {services} from '../../content/services';
import {useSite} from './Site';
import ContactIcon from './ContactIcon';
export default function Footer(){
  const {t,href}=useSite();const links=contactLinks();const social=links.filter(link=>!['phone','email','whatsapp'].includes(link.id));
  const channels=links.filter(link=>['email','phone','whatsapp'].includes(link.id));
  const address=t(contact.address.ar,contact.address.en)||contact.address.ar||contact.address.en;
  const map=httpsUrl(contact.address.mapUrl);
  const qr=registrationQr();
  return <footer className="digital-footer" id="site-footer"><div className="container">
    <div className="digital-footer-grid">
      <div className="digital-footer-identity"><Link href={href('/')} className="digital-footer-logo"><img className="identity-mark" src={brand.logo} width={2172} height={724} alt="DIGITAL EDGE — ديجيتال إيدج" loading="lazy"/></Link><p>{t(...footerContent.tagline)}</p>
        {social.length>0&&<div className="footer-socials">{social.map(link=><a key={link.id} href={link.href} target="_blank" rel="noopener noreferrer" aria-label={t(...link.label)}><ContactIcon name={link.id}/></a>)}</div>}
        {(company.registration||company.vat)&&<div className="footer-registration">{company.registration&&<p>{t('السجل التجاري','Commercial registration')}: <bdi>{company.registration}</bdi></p>}{company.vat&&<p>{t('الرقم الضريبي','VAT number')}: <bdi>{company.vat}</bdi></p>}{qr&&<img src={qr} width={88} height={88} loading="lazy" alt={t('رمز التحقق من بيانات الشركة','Company verification QR code')}/>}</div>}
      </div>
      <div><h2>{t('استكشف','Explore')}</h2><nav aria-label={t('استكشف الموقع','Explore the site')}>{footerContent.explore.map(item=><Link key={item.url} href={href(item.url)}>{t(item.ar,item.en)}</Link>)}</nav></div>
      <div><h2>{t('أبرز الخدمات','Featured services')}</h2><nav aria-label={t('خدمات الفوتر','Footer services')}>{footerContent.featuredServices.map(slug=>services.find(service=>service.slug===slug)).filter(service=>service!==undefined).map(service=><Link key={service.slug} href={href('/services/'+service.slug)}>{t(service.ar,service.en)}</Link>)}</nav></div>
      <div><h2>{t('تواصل معنا','Contact us')}</h2><div className="footer-channels">{channels.map(link=><a key={link.id} href={link.href} target={link.external?'_blank':undefined} rel={link.external?'noopener noreferrer':undefined}><ContactIcon name={link.id}/><span><small>{t(...link.label)}</small><bdi>{link.id==='whatsapp'?'+'+new URL(link.href).pathname.slice(1):link.value}</bdi></span></a>)}
        {address&&(map?<a href={map} target="_blank" rel="noopener noreferrer"><ContactIcon name="address"/><span>{address}</span></a>:<p className="footer-address"><ContactIcon name="address"/>{address}</p>)}
        <Link href={href('/contact')}><ContactIcon name="assistant"/>{t('أرسل رسالة للفريق','Send a message to the team')}</Link>
      </div></div>
    </div>
    <div className="digital-footer-bottom"><span>© {new Date().getFullYear()} {t(brand.nameAr,brand.name)}. {t('جميع الحقوق محفوظة.','All rights reserved.')}</span><nav aria-label={t('روابط قانونية','Legal links')}>{footerContent.legal.map(item=><Link key={item.url} href={href(item.url)}>{t(item.ar,item.en)}</Link>)}</nav><button type="button" className="footer-top-button" onClick={()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}>{t('العودة للأعلى','Back to top')} ↑</button></div>
  </div></footer>;
}
