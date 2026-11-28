// محتوى القوائم المنسدلة في الهيدر (الكمبيوتر والجوال). لا نصوص خدمات أو قطاعات هنا: كلها مشتقة من السجلات.
// - الخدمات: من content/catalog/services.ts مجمعة بحسب المسار في service-groups.ts.
// - القطاعات: من content/catalog/sectors.ts.
// - الأعمال: الخدمات التي لها أعمال منشورة ثابتة (servicesWithPublicWork)؛ مشاريع لوحة الإدارة تظهر في "كل الأعمال".
import {servicesWithPublicWork} from './access';
import {serviceById, type Bi} from './catalog/services';
import {sectorCatalog, sectorHref} from './catalog/sectors';
import type {NavMenu} from './navigation';
import {serviceGroups} from './service-groups';

export type MenuLink = {href: string; title: Bi; description?: Bi; icon: string};
export type MenuGroup = {id: string; title?: Bi; links: MenuLink[]};
export type NavMenuContent = {heading: Bi; all: {href: string; label: Bi}; groups: MenuGroup[]};

export const navigationMenus: Record<NavMenu, NavMenuContent> = {
  services: {
    heading: {ar: 'خدمات ديجيتال إيدج', en: 'Digital Edge services'},
    all: {href: '/services', label: {ar: 'كل الخدمات', en: 'All services'}},
    groups: serviceGroups.map(group => ({
      id: group.id,
      title: {ar: group.ar, en: group.en},
      links: group.services.map(id => serviceById(id)!).map(service => ({
        href: '/services/' + service.slug, title: service.shortName, description: service.tagline, icon: service.icon,
      })),
    })),
  },
  industries: {
    heading: {ar: 'القطاعات التي نخدمها', en: 'Industries we serve'},
    all: {href: '/industries', label: {ar: 'كل القطاعات', en: 'All industries'}},
    groups: [{
      id: 'sectors',
      links: sectorCatalog.map(sector => ({
        href: sectorHref(sector.id), title: sector.name, icon: sector.icon,
        description: {ar: sector.examples.ar.join('، '), en: sector.examples.en.join(', ')},
      })),
    }],
  },
  work: {
    heading: {ar: 'أعمالنا حسب الخدمة', en: 'Our work by service'},
    all: {href: '/work', label: {ar: 'كل الأعمال', en: 'All work'}},
    groups: [{
      id: 'by-service',
      links: servicesWithPublicWork().map(service => ({href: '/work?category=' + service.id, title: service.shortName, icon: service.icon})),
    }],
  },
};
