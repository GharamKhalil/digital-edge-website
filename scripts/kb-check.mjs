// npm run kb:check — يتحقق من ملفات knowledge-base قبل النشر (ويعمل تلقائيًا قبل npm run build).
import {loadAssistant} from './kb-tools.mjs';

const result = loadAssistant();
for (const warning of result.warnings) console.warn('⚠ ' + warning);
if (!result.ok) {
  console.error('✖ قاعدة المعرفة تحتوي أخطاء / Knowledge base has errors:');
  for (const error of result.errors) console.error('  - ' + error);
  process.exit(1);
}
const count = lang => result.kb.entries[lang].length;
const questions = lang => result.kb.entries[lang].reduce((sum, entry) => sum + entry.questions.length, 0);
console.log(`✔ قاعدة المعرفة سليمة / Knowledge base OK — العربية: ${count('ar')} إجابة و${questions('ar')} صياغة سؤال · English: ${count('en')} answers, ${questions('en')} question phrasings.`);
