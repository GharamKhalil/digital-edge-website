// تحميل قاعدة المعرفة في الخادم: ملفات knowledge-base مع محتوى الموقع، ثم التحقق والفهرسة مرة واحدة لكل نسخة تشغيل.
// أثناء التطوير (npm run dev) يعيد Vite تحميل هذه الوحدة عند حفظ أي ملف JSON، فتُطبق التعديلات دون إعادة تشغيل الخادم.
// في الإنتاج تُضمَّن الملفات في البناء، فأي تعديل يحتاج إعادة بناء ونشر (دون أي تعديل في الكود).
import settings from '../../../knowledge-base/settings.json';
import company from '../../../knowledge-base/company.json';
import contactFile from '../../../knowledge-base/contact.json';
import servicesFile from '../../../knowledge-base/services.json';
import projectsFile from '../../../knowledge-base/projects.json';
import synonyms from '../../../knowledge-base/synonyms.json';
import faqAr from '../../../knowledge-base/faq.ar.json';
import faqEn from '../../../knowledge-base/faq.en.json';
import {buildKnowledgeBase} from './build';
import {knownIds, siteContent} from './site';
import {createAssistant, type Assistant} from './respond';
import {validateKnowledgeFiles, type KnowledgeFiles} from './schema';

export class KnowledgeBaseError extends Error {
  constructor(public problems: string[]) {
    super('Knowledge base is invalid:\n- ' + problems.join('\n- '));
  }
}

export const knowledgeFiles: KnowledgeFiles = {settings, company, contact: contactFile, services: servicesFile, projects: projectsFile, synonyms, faqAr, faqEn};

let cached: Assistant | undefined;

/** المساعد الجاهز (قاعدة معرفة مفهرسة). يرمي KnowledgeBaseError بأخطاء مفهومة إذا كانت الملفات غير صالحة. */
export function getAssistant(): Assistant {
  if (cached) return cached;
  const result = validateKnowledgeFiles(knowledgeFiles, knownIds());
  if (!result.ok) throw new KnowledgeBaseError(result.errors);
  for (const warning of result.warnings) console.warn('[knowledge-base] ' + warning);
  cached = createAssistant(buildKnowledgeBase(result.files, siteContent()));
  return cached;
}
