'use client';
import Link from 'next/link';
import {ExternalLink} from 'lucide-react';
import {brand} from '../../config/brand';
import {company} from '../../config/company';
import {contact,contactLinks,httpsUrl,registrationQr} from '../../config/contact';
import {footerContent} from '../../config/footer';
import {contactNavigation} from '../../content/navigation';
import {services} from '../../content/services';
import {useSite} from './Site';
import ContactIcon from './ContactIcon';

export default function Footer(){
  const {t,pick,href}=useSite();
  const links=contactLinks();
  const social=links.filter(link=>!['phone','email','whatsapp'].includes(link.id));
  const channels=['phone','email','whatsapp'].flatMap(id=>links.filter(link=>link.id===id));
  const address=pick(contact.address.ar,contact.address.en)||contact.address.ar||contact.address.en;
  const map=httpsUrl(contact.address.mapUrl);
  const parentUrl=httpsUrl(company.parentUrl);
  const qr=registrationQr();

  return <footer className="digital-footer" id="site-footer"><div className="container">
    <div className="digital-footer-grid">
      <div className="digital-footer-identity">
        <Link href={href('/')} className="digital-footer-logo"><img src={brand.logo} width={2172} height={724} alt="DIGITAL EDGE — ديجيتال إيدج" loading="lazy"/></Link>
        <p>{pick(...footerContent.tagline)}</p>
        {social.length>0&&<div className="footer-socials">{social.map(link=><a key={link.id} href={link.href} target="_blank" rel="noopener noreferrer" aria-label={pick(...link.label)}><ContactIcon name={link.id}/></a>)}</div>}
      </div>
      <div className="digital-footer-services"><h2>{t('common.services')}</h2><nav aria-label={t('site.footer.footerServices')}>{footerContent.featuredServices.map(slug=>services.find(service=>service.slug===slug)).filter(service=>service!==undefined).map(service=><Link key={service.slug} href={href('/services/'+service.slug)}>{pick(service.ar,service.en)}</Link>)}</nav></div>
      <div className="digital-footer-company"><h2>{pick('الشركة','Company')}</h2><nav aria-label={t('site.footer.exploreSite')}>
        {footerContent.explore.map(item=><Link key={item.url} href={href(item.url)}>{pick(item.ar,item.en)}</Link>)}
        <Link href={href(contactNavigation.url)}>{pick(contactNavigation.ar,contactNavigation.en)}</Link>
        {parentUrl&&<a href={parentUrl} target="_blank" rel="noopener noreferrer">{t('site.footer.parentCompany')} <ExternalLink size={13} aria-hidden="true"/></a>}
      </nav></div>
      <div className="digital-footer-contact"><h2>{t('common.contactUs')}</h2><div className="footer-channels">
        {channels.map(link=><a key={link.id} href={link.href} target={link.external?'_blank':undefined} rel={link.external?'noopener noreferrer':undefined}><ContactIcon name={link.id}/><bdi>{link.id==='whatsapp'?pick('راسلنا على واتساب','Message us on WhatsApp'):link.value}</bdi></a>)}
        {address&&(map?<a href={map} target="_blank" rel="noopener noreferrer"><ContactIcon name="address"/><span>{address}</span></a>:<p className="footer-address"><ContactIcon name="address"/>{address}</p>)}
        <Link href={href('/contact')}><ContactIcon name="assistant"/>{t('site.footer.sendMessageTeam')}</Link>
      </div>
        {(company.registration||company.vat)&&<div className="footer-registration">{company.registration&&<p>{t('site.footer.commercialRegistration')}: <bdi>{company.registration}</bdi></p>}{company.vat&&<p>{t('site.footer.vatNumber')}: <bdi>{company.vat}</bdi></p>}{qr&&<img src={qr} width={88} height={88} loading="lazy" alt={t('site.footer.companyVerificationQrCode')}/>}</div>}
      </div>
    </div>
    <div className="digital-footer-bottom"><span>© {new Date().getFullYear()} {pick(brand.nameAr,brand.name)}. {t('site.footer.rightsReserved')}</span><nav aria-label={t('site.footer.legalLinks')}>{footerContent.legal.map(item=><Link key={item.url} href={href(item.url)}>{pick(item.ar,item.en)}</Link>)}</nav><button type="button" className="footer-top-button" onClick={()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}>{t('site.footer.backTop')} ↑</button></div>
  </div></footer>;
}
