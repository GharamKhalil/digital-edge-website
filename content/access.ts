import type {Project} from '../lib/types';
import type {PortfolioProject} from './portfolio/types';
import {normalizeServiceId,serviceCatalog} from './catalog/services';
import {retiredConceptServices} from './catalog/legacy';
import {portfolioProjects,projectsForService} from './portfolio/projects';
import {sampleProjects} from './projects';
import {brandingExamples} from './portfolio/branding-examples';
import {isVisibleInWork} from './portfolio/work-visibility';

// واجهة قراءة واحدة للسجلات الحالية، دون نقل بيانات أو تعديل مخطط D1.
export {portfolioServices,portfolioServiceBySlug} from './portfolio/services';
export {services} from './services';
export {portfolioProjects,portfolioProjectBySlug,projectsForService} from './portfolio/projects';
export {serviceCatalog,serviceById,serviceBySlug,normalizeServiceId,isServiceId} from './catalog/services';
export type PublicProject =
  | {source:'managed';project:Project}
  | {source:'portfolio';project:PortfolioProject};

/** الخدمات التي لها أعمال منشورة ثابتة (نموذج تطبيقي أو عينة)، بترتيب السجل؛ لقائمة "أعمالنا" في الهيدر.
 * مشاريع لوحة الإدارة لا تُعرف هنا (تُقرأ من D1 في الخادم)، فتظهر عبر "كل الأعمال" وتصنيفات صفحة الأعمال. */
export function servicesWithPublicWork(){
  return serviceCatalog.filter(service=>isVisibleInWork(service.id)&&((service.id==='design'&&brandingExamples.length>0)||projectsForService(service.id).length>0||sampleProjects.some(project=>project.published&&!project.archived&&normalizeServiceId(project.category)===service.id)));
}

/** مميز أولًا ثم الترتيب ثم الاسم، ليكون الاختيار ثابتًا بين الطلبات. */
const byFeaturedThenOrder=(a:Project,b:Project)=>Number(!!b.featured)-Number(!!a.featured)||(a.order??100)-(b.order??100)||a.slug.localeCompare(b.slug);

/** تصنيف مشروع الإدارة هو معرّف الخدمة (والمعرّفات القديمة تُطبَّع)؛ لا تعرض مسودة أو مؤرشفًا حتى لو مررها مستهلك خطأً. */
export function managedProjectsForService(projects:Project[],service:string):Project[]{
  return projects.filter(project=>project.published&&!project.archived&&normalizeServiceId(project.category)===service)
    .sort(byFeaturedThenOrder);
}

/** سجلات قاعدة البيانات تستبدل العينة بالمعرّف؛ المنشور منها يتقدم عند تكرار الرابط. */
export function mergeManagedProjects(samples:Project[],stored:Project[],all=false):Project[]{
  const byId=new Map(samples.map(project=>[project.id,project]));
  for(const project of stored)byId.set(project.id,project);
  const list=[...byId.values()].filter(project=>all||project.published&&!project.archived);
  if(all)return list.sort((a,b)=>(a.order??100)-(b.order??100));
  const storedIds=new Set(stored.map(project=>project.id));
  const bySlug=new Map<string,Project>();
  for(const project of list){
    const existing=bySlug.get(project.slug);
    if(!existing||(!storedIds.has(existing.id)&&storedIds.has(project.id)))bySlug.set(project.slug,project);
  }
  return [...bySlug.values()].sort((a,b)=>(a.order??100)-(b.order??100));
}

/** المحتوى المنشور من الإدارة أولًا؛ للمشروع التجريبي رابط مستقل عند التعارض. */
export function resolvePublicProject(slug:string,managed:Project[],portfolio:PortfolioProject[]):PublicProject|null{
  const project=managed.find(item=>item.slug===slug&&item.published&&!item.archived);
  if(project)return {source:'managed',project};
  const concept=portfolio.find(item=>item.slug===slug);
  return concept?{source:'portfolio',project:concept}:null;
}

/** روابط لا يجوز لمشروع إدارة جديد أخذها: نماذج المحفظة الحالية وروابط المشاريع المؤرشفة التي تُحوَّل. */
export function isReservedProjectSlug(slug:string):boolean{
  return portfolioProjects.some(project=>project.slug===slug)||Object.hasOwn(retiredConceptServices,slug);
}

export type GalleryItem =
  | {source:'managed';key:string;href:string;project:Project}
  | {source:'concept';key:string;href:string;project:PortfolioProject}
  | {source:'sample';key:string;href:string;project:Project};

/**
 * قاعدة المعرض الحي (المرحلة 02): حتى `limit` عناصر منشورة لكل خدمة، دون تكرار رابط:
 * 1) أعمال الإدارة المنشورة (المميز ثم الترتيب)، 2) النماذج التطبيقية المبنية فعلًا (live)،
 * 3) النماذج التفاعلية الحالية في content/projects.ts. المسودات والمؤرشف والمخطط لا تظهر أبدًا.
 * عند نقص الأعمال يعيد العدد المتاح فقط؛ تعرض الواجهة حالة فارغة ولا تخترع أعمالًا.
 */
export function galleryItemsForService(service:string,managed:Project[],limit=3,concepts:PortfolioProject[]=portfolioProjects,samples:Project[]=sampleProjects):GalleryItem[]{
  const items:GalleryItem[]=[];const seen=new Set<string>();
  const add=(item:GalleryItem,slug:string)=>{if(items.length<limit&&!seen.has(slug)){seen.add(slug);items.push(item)}};
  for(const project of managedProjectsForService(managed,service))add({source:'managed',key:'managed-'+project.id,href:'/work/'+project.slug,project},project.slug);
  for(const project of concepts.filter(item=>item.service===service&&item.status==='live').sort((a,b)=>a.number-b.number))add({source:'concept',key:'concept-'+project.id,href:'/work/concepts/'+project.slug,project},project.slug);
  for(const project of managedProjectsForService(samples,service))add({source:'sample',key:'sample-'+project.id,href:'/work/samples/'+project.slug,project},project.slug);
  return items;
}
