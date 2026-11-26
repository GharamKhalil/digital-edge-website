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
