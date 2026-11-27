import type {Project} from '../lib/types';
import type {PortfolioProject} from './portfolio/types';

// واجهة قراءة واحدة للسجلات الحالية، دون نقل بيانات أو تعديل مخطط D1.
export {portfolioServices,portfolioServiceBySlug} from './portfolio/services';
export {services} from './services';
export {portfolioProjects,portfolioProjectBySlug,projectsForService} from './portfolio/projects';
export type PublicProject =
  | {source:'managed';project:Project}
  | {source:'portfolio';project:PortfolioProject};

/** تصنيف مشروع الإدارة هو معرّف الخدمة؛ لا تعرض مسودة أو مؤرشفًا حتى لو مررها مستهلك خطأً. */
export function managedProjectsForService(projects:Project[],service:string):Project[]{
  return projects.filter(project=>project.published&&!project.archived&&project.category===service)
    .sort((a,b)=>(a.order??100)-(b.order??100));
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
