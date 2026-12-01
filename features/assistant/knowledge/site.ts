// محتوى الموقع الذي يقرؤه المساعد (دون ملفات JSON)، ليُحمَّل أيضًا في أدوات الفحص والاختبارات.
import {brand} from '../../../config/brand';
import {company as companyInfo} from '../../../config/company';
import {contact} from '../../../config/contact';
import {faqs} from '../../../content/faqs';
import {sectorCatalog} from '../../../content/catalog/sectors';
import {platformDisclaimer, serviceCatalog, serviceScope, serviceSupport} from '../../../content/catalog/services';
import {portfolioProjects} from '../../../content/portfolio/projects';
import {steps} from '../../../content/services';
import type {SiteContent} from './build';

export function siteContent(): SiteContent {
  return {
    brand: brand.name,
    companyName: companyInfo.name.replace(/ Company$/, ''),
    contact: {email: contact.email, phone: contact.phone, whatsappUrl: contact.whatsapp},
    services: serviceCatalog.map(service => ({
      id: service.id, slug: service.slug, name: service.name, shortName: service.shortName, summary: service.summary, audiences: service.audiences, capabilities: service.capabilities, tech: service.tech,
      deliverables: serviceScope[service.id].deliverables, platforms: service.platforms,
    })),
    support: serviceSupport,
    platformDisclaimer,
    siteFaqs: faqs,
    projects: portfolioProjects.map(project => ({slug: project.slug, name: project.name, summary: project.summary, sector: project.sector, status: project.status, service: project.service, hasDemo: project.status === 'live' && !!project.demo})),
    sectors: sectorCatalog.map(sector => ({id: sector.id, name: sector.name})),
    steps,
  };
}

export function knownIds() {
  return {serviceIds: serviceCatalog.map(service => service.id), projectSlugs: portfolioProjects.map(project => project.slug), siteFaqIds: faqs.map(faq => faq.id)};
}
