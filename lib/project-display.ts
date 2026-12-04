import type { Project } from './types';
// إخفاء أغلفة النماذج القديمة من صفحة الأعمال مع إبقاء المشاريع المنشورة الأخرى.
export function visibleWorkProjects(projects: Project[], hiddenCovers: string[]): Project[] {
  const hidden = new Set(hiddenCovers.map(cover => cover.split(/[?#]/, 1)[0]));
  return projects.filter(project => project.published && !project.archived && !hidden.has((project.cover || '').split(/[?#]/, 1)[0]));
}
// منطق البحث المشترك؛ قواعد النشر تبقى على الخادم.
export function filterProjects(projects: Project[], category: string, query: string) {
  const search = query.trim().toLocaleLowerCase();
  return projects.filter(project => (category === 'all' || project.category === category) &&
    [project.title, project.titleEn, project.description, project.descriptionEn]
      .filter(Boolean).join(' ').toLocaleLowerCase().includes(search));
}
/** مفتاح تسمية نوع المشروع في locales (work.kind.*). */
export function projectKindKey(kind: string): 'work.kind.demo' | 'work.kind.team' | 'work.kind.client' {
  return kind === 'demo' ? 'work.kind.demo' : kind === 'team' ? 'work.kind.team' : 'work.kind.client';
}

/** ترتيب المعرض (المرحلة 09): "featured" = المميز أولًا ثم ترتيب الإدارة ثم العنوان؛ "latest" = الأحدث بتاريخ الإنشاء، وغير المؤرخ أخيرًا.
 * أي قيمة أخرى تعامل كـ featured. لا يغيّر القائمة الأصلية. */
export type ProjectSort = 'featured' | 'latest';
export function sortProjects(projects: Project[], mode: string): Project[] {
  const byFeatured = (a: Project, b: Project) => Number(!!b.featured) - Number(!!a.featured) || (a.order ?? 100) - (b.order ?? 100) || a.title.localeCompare(b.title);
  if (mode !== 'latest') return [...projects].sort(byFeatured);
  const time = (project: Project) => project.createdAt ? Date.parse(project.createdAt) || 0 : -Infinity;
  return [...projects].sort((a, b) => time(b) - time(a) || byFeatured(a, b));
}
