// شكل ملفات knowledge-base/*.json والتحقق منها. الأخطاء تُكتب بلغة مفهومة مع اسم الملف ومسار الحقل،
// ويشغّلها: npm run kb:check، والاختبارات، والخادم قبل استخدام القاعدة.
import {z} from 'zod';

const text = (max: number) => z.string().trim().min(1).max(max);
const bilingual = (max: number) => z.object({ar: text(max), en: text(max)}).strict();
const bilingualList = (max: number, count: number) => z.object({ar: z.array(text(max)).max(count), en: z.array(text(max)).max(count)}).strict();
/** رابط داخلي (/services) أو واتساب/البريد من إعدادات التواصل. */
const href = z.string().trim().max(300).refine(value => (value.startsWith('/') && !value.startsWith('//')) || value === '{{whatsapp}}' || value === '{{mailto}}', {message: 'الرابط يجب أن يبدأ بـ / أو يكون {{whatsapp}} أو {{mailto}}'});
const id = z.string().trim().regex(/^[a-z0-9][a-z0-9-]{1,60}$/, 'المعرّف أحرف إنجليزية صغيرة وأرقام وشرطات فقط (مثل start-project)');
const category = z.string().trim().regex(/^[a-z-]{2,30}$/).default('general');

export const monolingualEntrySchema = z.object({
  id,
  category,
  /** خدمة مرتبطة بالإجابة (لتذكر موضوع المحادثة). */
  service: z.string().trim().max(40).optional(),
  question: text(300),
  variants: z.array(text(300)).max(60).default([]),
  keywords: z.array(text(80)).max(60).default([]),
  answer: text(3000),
  links: z.array(z.object({label: text(80), href}).strict()).max(4).default([]),
}).strict();

/** إضافة صياغات وكلمات لإجابة موجودة في الموقع (مثل site-faq:cost) دون تكرار نص الإجابة. */
export const extensionSchema = z.object({
  extends: z.string().trim().regex(/^(site-faq|service|project|company|contact|faq):[a-z0-9-]+$/, 'extends يجب أن يكون مثل site-faq:cost'),
  variants: z.array(text(300)).max(60).default([]),
  keywords: z.array(text(80)).max(60).default([]),
  links: z.array(z.object({label: text(80), href}).strict()).max(4).default([]),
}).strict();

export const faqFileSchema = z.object({
  version: z.literal(1),
  language: z.enum(['ar', 'en']),
  entries: z.array(z.union([extensionSchema, monolingualEntrySchema])).max(2000),
}).strict();

export const bilingualEntrySchema = z.object({
  id,
  category,
  service: z.string().trim().max(40).optional(),
  question: bilingual(300),
  variants: bilingualList(300, 60).default({ar: [], en: []}),
  keywords: bilingualList(80, 60).default({ar: [], en: []}),
  answer: bilingual(3000),
  links: z.array(z.object({href, label: bilingual(80)}).strict()).max(4).default([]),
}).strict();

export const entriesFileSchema = z.object({version: z.literal(1), entries: z.array(bilingualEntrySchema).max(1000)}).strict();

export const servicesFileSchema = z.object({
  version: z.literal(1),
  note: z.string().optional(),
  services: z.record(z.string(), z.object({
    keywords: bilingualList(80, 80).default({ar: [], en: []}),
    entries: z.array(bilingualEntrySchema).max(200).default([]),
  }).strict()),
}).strict();

export const projectsFileSchema = z.object({
  version: z.literal(1),
  note: z.string().optional(),
  projects: z.record(z.string(), z.object({keywords: bilingualList(80, 80)}).strict()),
}).strict();

export const synonymsFileSchema = z.object({
  version: z.literal(1),
  note: z.string().optional(),
  groups: z.array(z.object({id, terms: z.array(text(80)).min(2).max(120)}).strict()).max(500),
}).strict();

const linkLabels = z.object({startProject: text(80), contact: text(80), support: text(80), faq: text(80), projectDetails: text(80), tryProject: text(80), requestSimilar: text(80)}).strict();

export const settingsFileSchema = z.object({
  version: z.literal(1),
  matching: z.object({
    minConfidence: z.number().min(0.1).max(0.95),
    minMatchedWeight: z.number().min(0).max(20),
    ambiguityMargin: z.number().min(0).max(0.5),
  }).strict(),
  messages: z.object({
    greeting: bilingual(600), greetingReply: bilingual(600), thanksReply: bilingual(600),
    unknown: bilingual(600), unknownNotified: bilingual(300), leadNote: bilingual(600),
    contextPrefix: bilingual(120), whatsappPrefill: bilingual(600), whatsappGeneral: bilingual(300),
    contactReceived: bilingual(300), contactNotified: bilingual(300), contactNotSent: bilingual(300),
  }).strict(),
  suggestions: bilingualList(120, 8),
  /** صيغ الأسئلة والإجابات المولدة تلقائيًا من خدمات الموقع ومشاريعه، وتسميات الروابط. */
  templates: z.object({
    serviceQuestions: bilingualList(200, 10), serviceAnswer: bilingual(600), supportQuestion: bilingual(200), supportAnswer: bilingual(600),
    projectQuestions: bilingualList(200, 10), projectAnswerLive: bilingual(600), projectAnswerPlanned: bilingual(600), projectListItem: bilingual(200), projectListItemLive: bilingual(200),
    labels: z.object({ar: linkLabels, en: linkLabels}).strict(),
  }).strict(),
}).strict();

export type MonolingualEntry = z.infer<typeof monolingualEntrySchema>;
export type Extension = z.infer<typeof extensionSchema>;
export type BilingualEntry = z.infer<typeof bilingualEntrySchema>;
export type KnowledgeSettings = z.infer<typeof settingsFileSchema>;
export type KnowledgeFiles = {
  settings: unknown; company: unknown; contact: unknown; services: unknown; projects: unknown; synonyms: unknown; faqAr: unknown; faqEn: unknown;
};
export type ParsedKnowledgeFiles = {
  settings: KnowledgeSettings;
  company: z.infer<typeof entriesFileSchema>;
  contact: z.infer<typeof entriesFileSchema>;
  services: z.infer<typeof servicesFileSchema>;
  projects: z.infer<typeof projectsFileSchema>;
  synonyms: z.infer<typeof synonymsFileSchema>;
  faqAr: z.infer<typeof faqFileSchema>;
  faqEn: z.infer<typeof faqFileSchema>;
};

export const FILE_NAMES: Record<keyof KnowledgeFiles, string> = {
  settings: 'settings.json', company: 'company.json', contact: 'contact.json', services: 'services.json',
  projects: 'projects.json', synonyms: 'synonyms.json', faqAr: 'faq.ar.json', faqEn: 'faq.en.json',
};

const SCHEMAS = {settings: settingsFileSchema, company: entriesFileSchema, contact: entriesFileSchema, services: servicesFileSchema, projects: projectsFileSchema, synonyms: synonymsFileSchema, faqAr: faqFileSchema, faqEn: faqFileSchema};

export const ANSWER_PLACEHOLDERS = ['brand', 'companyName', 'email', 'phone', 'whatsappNumber', 'servicesList', 'sectorsList', 'processSteps', 'projectsList', 'platformsList', 'platformDisclaimer', 'supportFeatures', 'techList'] as const;

export type ValidationResult = {ok: true; files: ParsedKnowledgeFiles; warnings: string[]} | {ok: false; errors: string[]; warnings: string[]};

function describe(file: string, issue: z.core.$ZodIssue): string {
  const where = issue.path.length ? issue.path.map(part => typeof part === 'number' ? `[${part}]` : '.' + String(part)).join('').replace(/^\./, '') : '(الملف كاملًا)';
  return `${file} ← ${where}: ${issue.message}`;
}

/** يتحقق من كل الملفات معًا، ومن الروابط بينها وبين محتوى الموقع (معرّفات الخدمات والمشاريع والأسئلة). */
export function validateKnowledgeFiles(raw: KnowledgeFiles, known: {serviceIds: string[]; projectSlugs: string[]; siteFaqIds: string[]}): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const parsed: Partial<ParsedKnowledgeFiles> = {};
  for (const key of Object.keys(SCHEMAS) as (keyof KnowledgeFiles)[]) {
    const result = SCHEMAS[key].safeParse(raw[key]);
    if (result.success) (parsed as Record<string, unknown>)[key] = result.data;
    else for (const issue of result.error.issues.slice(0, 20)) errors.push(describe(FILE_NAMES[key], issue));
  }
  if (errors.length) return {ok: false, errors, warnings};
  const files = parsed as ParsedKnowledgeFiles;
  if (files.faqAr.language !== 'ar') errors.push('faq.ar.json ← language: يجب أن تكون "ar"');
  if (files.faqEn.language !== 'en') errors.push('faq.en.json ← language: يجب أن تكون "en"');

  const seen = new Map<string, string>();
  const claim = (entryId: string, file: string) => {
    const previous = seen.get(entryId);
    if (previous && previous !== file) errors.push(`${file} ← ${entryId}: المعرّف مستخدم أيضًا في ${previous}؛ اجعل كل معرّف فريدًا`);
    seen.set(entryId, file);
  };
  for (const entry of files.company.entries) claim(entry.id, 'company.json');
  for (const entry of files.contact.entries) claim(entry.id, 'contact.json');
  for (const [serviceId, service] of Object.entries(files.services.services)) {
    if (!known.serviceIds.includes(serviceId)) errors.push(`services.json ← services.${serviceId}: خدمة غير موجودة في content/catalog/services.ts (المتاح: ${known.serviceIds.join(', ')})`);
    for (const entry of service.entries) claim(entry.id, 'services.json');
  }
  for (const slug of Object.keys(files.projects.projects)) if (!known.projectSlugs.includes(slug)) errors.push(`projects.json ← projects.${slug}: مشروع غير موجود في content/portfolio/projects.ts`);
  const faqIds: Record<'ar' | 'en', Set<string>> = {ar: new Set(), en: new Set()};
  for (const [lang, file] of [['ar', files.faqAr], ['en', files.faqEn]] as const) {
    const name = `faq.${lang}.json`;
    const local = new Set<string>();
    for (const entry of file.entries) {
      if ('extends' in entry) {
        const [kind, target] = entry.extends.split(':');
        const exists = kind === 'site-faq' ? known.siteFaqIds.includes(target) : kind === 'service' ? known.serviceIds.includes(target) : kind === 'project' ? known.projectSlugs.includes(target) : true;
        if (!exists) errors.push(`${name} ← extends "${entry.extends}": الهدف غير موجود`);
        continue;
      }
      if (local.has(entry.id)) errors.push(`${name} ← ${entry.id}: المعرّف مكرر داخل الملف`);
      local.add(entry.id);
      faqIds[lang].add(entry.id);
      if (seen.has(entry.id)) errors.push(`${name} ← ${entry.id}: المعرّف مستخدم أيضًا في ${seen.get(entry.id)}`);
      if (entry.service && !known.serviceIds.includes(entry.service)) errors.push(`${name} ← ${entry.id}.service: خدمة غير معروفة "${entry.service}"`);
    }
  }
  for (const entryId of faqIds.ar) if (!faqIds.en.has(entryId)) warnings.push(`faq.en.json: لا توجد ترجمة إنجليزية للسؤال "${entryId}" (يبقى متاحًا بالعربية فقط)`);
  for (const entryId of faqIds.en) if (!faqIds.ar.has(entryId)) warnings.push(`faq.ar.json: لا توجد ترجمة عربية للسؤال "${entryId}" (يبقى متاحًا بالإنجليزية فقط)`);

  // العناصر النائبة المعروفة فقط، فلا يظهر {{...}} حرفيًا للعميل.
  const checkText = (value: string, where: string) => {
    for (const match of value.matchAll(/\{\{(\w+)\}\}/g)) if (!(ANSWER_PLACEHOLDERS as readonly string[]).includes(match[1])) errors.push(`${where}: عنصر نائب غير معروف {{${match[1]}}} (المتاح: ${ANSWER_PLACEHOLDERS.join(', ')})`);
  };
  const scanBilingual = (entries: {id: string; answer: {ar: string; en: string}}[], file: string) => entries.forEach(entry => { checkText(entry.answer.ar, `${file} ← ${entry.id}.answer.ar`); checkText(entry.answer.en, `${file} ← ${entry.id}.answer.en`); });
  scanBilingual(files.company.entries, 'company.json');
  scanBilingual(files.contact.entries, 'contact.json');
  for (const service of Object.values(files.services.services)) scanBilingual(service.entries, 'services.json');
  for (const [lang, file] of [['ar', files.faqAr], ['en', files.faqEn]] as const) for (const entry of file.entries) if (!('extends' in entry)) checkText(entry.answer, `faq.${lang}.json ← ${entry.id}.answer`);
  const groups = new Set<string>();
  for (const group of files.synonyms.groups) {
    if (groups.has(group.id)) errors.push(`synonyms.json ← ${group.id}: مجموعة مكررة`);
    groups.add(group.id);
  }
  return errors.length ? {ok: false, errors, warnings} : {ok: true, files, warnings};
}
