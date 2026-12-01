// npm run kb:ask -- "سؤالك" — يجرب سؤالًا على المساعد من الطرفية دون تشغيل الموقع (مفيد بعد إضافة أسئلة جديدة).
// خيارات: --lang en لتحديد لغة الصفحة، و--debug لعرض أقرب النتائج ودرجة الثقة.
import {loadAssistant} from './kb-tools.mjs';

const args = process.argv.slice(2);
const lang = args.includes('--lang') ? args[args.indexOf('--lang') + 1] : 'ar';
const debug = args.includes('--debug');
const question = args.filter((arg, index) => !arg.startsWith('--') && args[index - 1] !== '--lang').join(' ');
if (!question) { console.error('اكتب السؤال: npm run kb:ask -- "كم تكلفة الموقع؟"'); process.exit(1); }
const result = loadAssistant();
if (!result.ok) { for (const error of result.errors) console.error('✖ ' + error); process.exit(1); }
const reply = result.modules.respond.respond(result.assistant, {message: question, pageLang: lang === 'en' ? 'en' : 'ar'});
console.log(`\n[${reply.kind}] الثقة/confidence: ${reply.confidence} · المصدر/entry: ${reply.entryId ?? '—'}${reply.topic ? ' · الموضوع/topic: ' + reply.topic.label : ''}\n`);
console.log(reply.answer);
for (const link of reply.links) console.log(`  → ${link.label}: ${link.href}`);
if (reply.whatsapp) console.log(`  → WhatsApp: ${reply.whatsapp}`);
if (debug) {
  console.log('\nأقرب النتائج / closest matches:');
  for (const hit of result.modules.search.search(result.assistant.indexes[reply.lang], question, 6)) console.log(`  ${hit.confidence.toFixed(2)}  ${hit.entry.id}  — ${hit.entry.questions[0]}`);
}
