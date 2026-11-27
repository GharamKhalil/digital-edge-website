import type { PortfolioService } from './types';
import { serviceCatalog } from '../catalog/services';

// عرض مشتق من السجل الموحد content/catalog/services.ts — لا تضف بيانات خدمات هنا.
export const portfolioServices: PortfolioService[] = serviceCatalog.map(service => ({ ...service, features: service.capabilities }));

export const portfolioServiceBySlug = (slug: string) => portfolioServices.find(service => service.slug === slug);
