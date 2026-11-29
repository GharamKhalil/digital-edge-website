import type { Project } from './types';
// منطق البحث المشترك؛ قواعد النشر تبقى على الخادم.
export function filterProjects(projects: Project[], category: string, query: string) {
  const search = query.trim().toLocaleLowerCase();
  return projects.filter(project => (category === 'all' || project.category === category) &&
    [project.title, project.titleEn, project.description, project.descriptionEn]
      .filter(Boolean).join(' ').toLocaleLowerCase().includes(search));
}
export function projectKind(kind: string): readonly [
  string,
  string
] {
  if (kind === 'demo')
    return ['نموذج تطبيقي', 'Concept demo'] as const;
  if (kind === 'team')
    return ['من أعمال الفريق', 'Team work'] as const;
  return ['مشروع عميل', 'Client project'] as const;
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
