// عقد مشروع الإدارة، مشترك بين الخادم والمحرر. المسودة مرنة (اسم ورابط فقط)، وشروط النشر تُفحص عند النشر وحده.
import {z} from 'zod';
import {isServiceId, normalizeServiceId} from '../content/catalog/services';
import {SECTOR_IDS} from '../content/catalog/sectors';

export const MAX_GALLERY = 12;

/** روابط مسموحة: أصول الموقع، وسائط المشاريع المرفوعة، أو HTTPS خارجي. */
export function safeProjectUrl(value: string): boolean {
  if (!value) return true;
  if (value.startsWith('/assets/') || value.startsWith('/media/projects/')) return !value.includes('..');
  try { return new URL(value).protocol === 'https:'; } catch { return false; }
}

const text = (max: number) => z.string().max(max).optional();
const link = z.string().max(2000).refine(safeProjectUrl).optional();
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(100);

export const projectSchema = z.object({
  id: z.string().max(100).optional(),
  slug,
  title: z.string().trim().min(2).max(180),
  titleEn: text(180),
  description: z.string().max(1000).default(''),
  descriptionEn: text(1000),
  category: z.string().max(80).transform(value => normalizeServiceId(value) ?? value).refine(isServiceId, 'Unknown service'),
  sector: z.enum(SECTOR_IDS).or(z.literal('')).optional(),
  kind: z.enum(['demo', 'team', 'client']),
  cover: z.string().max(2000).refine(safeProjectUrl).default(''),
  coverAlt: text(200),
  coverAltEn: text(200),
  gallery: z.array(z.string().max(2000).refine(safeProjectUrl)).max(MAX_GALLERY).optional(),
  galleryCaptions: z.array(z.object({ar: z.string().max(200), en: z.string().max(200)})).max(MAX_GALLERY).optional(),
  technologies: z.array(z.string().trim().min(1).max(40)).max(15).optional(),
  challenge: text(5000), challengeEn: text(5000),
  solution: text(5000), solutionEn: text(5000),
  scope: text(5000), scopeEn: text(5000),
  results: text(5000), resultsEn: text(5000),
  seoDescription: text(180), seoDescriptionEn: text(180),
  demo: z.string().max(80).optional(),
  url: link, demoUrl: link, videoUrl: link,
  order: z.number().int().min(0).max(10000).optional(),
  featured: z.boolean().optional(),
  published: z.boolean(),
  archived: z.boolean().optional(),
});

export type ProjectInput = z.infer<typeof projectSchema>;

export type PublishProblem = {field: string; ar: string; en: string};

/** ما ينقص المشروع ليظهر للزوار. يقبل قيم النموذج الناقصة، فيستخدمه المحرر لعرض القائمة أثناء الكتابة. */
export function publishProblems(project: Partial<Record<'titleEn' | 'description' | 'descriptionEn' | 'cover', string | undefined>>): PublishProblem[] {
  const short = (value: string | undefined, min: number) => (value ?? '').trim().length < min;
  const problems: PublishProblem[] = [];
  if (short(project.titleEn, 2)) problems.push({field: 'titleEn', ar: 'الاسم بالإنجليزية', en: 'English title'});
  if (short(project.description, 5)) problems.push({field: 'description', ar: 'الوصف العربي', en: 'Arabic description'});
  if (short(project.descriptionEn, 5)) problems.push({field: 'descriptionEn', ar: 'الوصف الإنجليزي', en: 'English description'});
  if (short(project.cover, 1)) problems.push({field: 'cover', ar: 'صورة الغلاف', en: 'Cover image'});
  return problems;
}

/** روابط المشروع السابقة، لتحويلها بعد تغيير الرابط. تُحسب في الخادم من السجل المخزن، لا من إرسال العميل. */
export function nextPreviousSlugs(stored: {slug: string; previousSlugs?: string[]; everPublished?: boolean} | undefined, newSlug: string): string[] {
  if (!stored) return [];
  const list = new Set(stored.previousSlugs ?? []);
  // رابط لم يُنشر قط لا يحتاج تحويلًا.
  if (stored.slug !== newSlug && stored.everPublished) list.add(stored.slug);
  list.delete(newSlug);
  return [...list].slice(-20);
}
