'use client';
import FeaturedCarousel from './FeaturedCarousel';
import {websiteExamples} from '../../../content/portfolio/website-examples';
import {storeExamples} from '../../../content/portfolio/store-examples';
import {mobileAppExamples} from '../../../content/portfolio/mobile-app-examples';
import {brandingExamples} from '../../../content/portfolio/branding-examples';
import {isVisibleInWork} from '../../../content/portfolio/work-visibility';
import {normalizeServiceId} from '../../../content/catalog/services';
import {contact,contactHref} from '../../../config/contact';
import {projectDemosEnabled} from '../../../config/demo-access';
import type {Project} from '../../../lib/types';
import {useSite,SectionHeading,Button} from '../../../shared/site/Site';

// نستخدم بيانات النماذج نفسها في المعرض وصفحة الأعمال دون نسخ محتواها.
const exampleGroups = [websiteExamples,storeExamples,mobileAppExamples,brandingExamples] as const;
// النماذج القديمة المحددة أزيلت من هذا القسم فقط، وتبقى ملفاتها ومساراتها متاحة لبقية الموقع.
const retiredFeaturedIds = new Set(['demo-store','demo-system','demo-mobile']);
const retiredFeaturedSlugs = new Set(['commerce-studio','operations-hub','service-app']);
const retiredFeaturedImages = new Set(['/assets/store.webp','/assets/systems.webp','/assets/mobile.webp']);
const exampleProjects = Array.from({length: Math.max(...exampleGroups.map(group=>group.length))},(_,index)=>
  exampleGroups.flatMap((group,categoryIndex)=>{
    const example=group[index];
    return example?[{id:example.id,slug:example.id,title:example.name.ar,titleEn:example.name.en,
      description:example.description.ar,descriptionEn:example.description.en,
      category:['websites','ecommerce','mobile-apps','design'][categoryIndex],kind:'example',cover:example.image,
      background:example.background,colors:'colors' in example?example.colors:[example.background,example.accent],example:true}]:[];
  })
).flat();

export default function FeaturedWork({projects}:{projects:Project[]}) {
  const {t}=useSite();
  const featured=projects.filter(project=>project.featured&&project.published&&!project.archived&&isVisibleInWork(normalizeServiceId(project.category)??project.category)&&(projectDemosEnabled||project.kind!=='demo')&&!retiredFeaturedIds.has(project.id)&&!retiredFeaturedSlugs.has(project.slug)&&!retiredFeaturedImages.has(project.cover.split(/[?#]/,1)[0]));
  return <section className="container section home-featured">
    <SectionHeading label={t('home.featuredWork.selectedWork')} title={t('home.featuredWork.exploreWhatBuild')} desc={t('home.featuredWork.showcaseDescription')} />
    <FeaturedCarousel projects={[...exampleProjects,...featured]} whatsappUrl={contactHref('whatsapp',contact.whatsapp)}/>
    <div className="section-action"><Button to="/work" secondary>{t('home.featuredWork.work')}</Button></div>
  </section>;
}
