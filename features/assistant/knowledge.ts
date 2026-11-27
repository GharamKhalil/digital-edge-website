// معرفة محلية من المحتوى المعتمد؛ لا يوجد اتصال بنموذج ذكاء اصطناعي.
import {services} from '../../content/services';
import {faqs} from '../../content/faqs';
import {portfolioProjects} from '../../content/portfolio/projects';
import {portfolioServices} from '../../content/portfolio/services';
export type AssistantLink={href:string;label:string};
export type AssistantReply={mode:'local';answer:string;links:AssistantLink[]};
export const assistantPrompts=[['خدماتكم','Your services'],['أريد موقعًا','I need a website'],['أريد تطبيقًا','I need an app'],['تكلفة المشروع','Project cost'],['مدة التنفيذ','Delivery timing'],['التواصل مع الفريق','Contact the team']];
function normalize(value:string){return value.toLowerCase().replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/[ً-ٰٟ]/g,'').trim()}
export function answerQuestion(message:string,lang:'ar'|'en'):AssistantReply{
  const ar=lang==='ar';const query=normalize(message);const t=(a:string,b:string)=>ar?a:b;
  const contact={href:'/contact',label:t('تواصل مع الفريق','Contact the team')};
  function faq(id:string):AssistantReply{
    const item=faqs.find(item=>item.id===id)!;
    return {mode:'local',answer:t(item.a,item.aEn),links:[{href:'/faq',label:t('الأسئلة الشائعة','FAQ')},contact]};
  }
  if(/تكلف|سعر|ميزاني|cost|price|budget|مده|مدة|موعد|وقت|timing|duration|deadline|how long/.test(query))return faq('cost');
  if(/صيان|دعم|mainten|support/.test(query))return faq('maintenance');
  if(/ملكي|الكود|ownership|own the code/.test(query))return faq('ownership');
  if(/الفريق|contact|team|بريد|هاتف|whatsapp/.test(query)||(/تواصل/.test(query)&&!/اجتماعي/.test(query)))return {mode:'local',answer:t('يمكنك إرسال رسالة للفريق من الخيار داخل هذه النافذة، أو استخدام صفحة التواصل. لا أحدد وقت رد غير معتمد.','Use “Send a message to the team” in this window, or the contact page. Response timing is not guaranteed here.'),links:[contact]};
  // Portfolio: named projects first, then sector keywords → the matching service page and its live demos.
  const padded=' '+query.replace(/[^\p{L}\p{N}]+/gu,' ')+' ';const has=(name:string)=>padded.includes(' '+normalize(name).replace(/[^\p{L}\p{N}]+/gu,' ').trim()+' ')||padded.includes(' ال'+normalize(name).trim()+' ');
  const project=portfolioProjects.find(p=>has(p.name.ar)||has(p.name.en));
  if(project){const links=[{href:'/work/concepts/'+project.slug,label:t('تفاصيل المشروع','Project details')}];if(project.status==='live')links.push({href:'/demos/'+project.slug,label:t('جرّب المشروع','Try the demo')});links.push({href:'/project-builder?reference='+project.slug+'&service='+project.service,label:t('اطلب مشروعًا مشابهًا','Request a similar project')});return {mode:'local',answer:t(project.summary.ar,project.summary.en)+(project.status==='live'?'':t(' (التجربة المباشرة ضمن خطة التنفيذ.)',' (Live demo on the roadmap.)')),links}}
  const sectors:[RegExp,string][]=[[/عقار|فلل|فيلا|real estate|property|villa/,'abaad-real-estate'],[/اسنان|عياده|عيادة|dental|clinic|teeth/,'smile-clinic'],[/تجميل|مستحضرات|cosmetic/,'jamalak-factory']];
  const sector=sectors.find(([pattern])=>pattern.test(query))?.[1];
  if(sector){const p=portfolioProjects.find(x=>x.slug===sector)!;const svc=portfolioServices.find(x=>x.slug===p.service)!;const links=[{href:'/services/'+svc.slug,label:t(svc.name.ar,svc.name.en)},{href:'/work/concepts/'+p.slug,label:t(p.name.ar,p.name.en)}];if(p.status==='live')links.push({href:'/demos/'+p.slug,label:t('جرّب '+p.name.ar,'Try '+p.name.en)});return {mode:'local',answer:t('نقترح خدمة «'+svc.name.ar+'». من نماذجنا ذات الصلة: '+p.name.ar+' — '+p.summary.ar,'We suggest “'+svc.name.en+'”. A related concept: '+p.name.en+' — '+p.summary.en),links}}
  // الخدمات السابقة صارت حلولًا فرعية: اللوجستيات والمطاعم والمحاسبة ضمن الأنظمة، والتوصيل ضمن تطبيقات الجوال.
  const matches:[RegExp,string][]=[[/لوجست|شحن|اسطول|logistic|fleet|shipping/,'business-systems'],[/مطعم|كاشير|pos|restaurant/,'business-systems'],[/توصيل|delivery/,'mobile-apps'],[/تشغيل.*متجر|store operations/,'store-operations'],[/تصميم|هويه|ui\/ux|branding|design/,'design'],[/تطبيق|جوال|app|mobile/,'mobile-apps'],[/متجر|store|ecommerce|commerce/,'ecommerce'],[/موقع|ويب|website|web/,'websites'],[/نظام|انظمه|انظمة|لوح|system|dashboard/,'business-systems'],[/محاسب|فوتر|accounting|invoice/,'business-systems'],[/ذكاء|اتمت|automation|\bai\b/,'automation-ai'],[/تسويق|تواصل اجتماعي|marketing|social/,'social-media']];
  const slug=matches.find(([pattern])=>pattern.test(query))?.[1];
  if(slug){const service=services.find(service=>service.slug===slug)!;return {mode:'local',answer:t(service.description,service.descriptionEn),links:[{href:'/services/'+slug,label:t(service.ar,service.en)},{href:'/project-builder?service='+slug,label:t('ابدأ مشروعك','Start your project')}]}}
  if(/خدمات|services|تقدمون|تقدم/.test(query))return {mode:'local',answer:t('نقدم تطوير المواقع والتطبيقات والمتاجر والأنظمة، وتصميم التجربة والهوية والتسويق والتشغيل والأتمتة. اختر خدمة للاطلاع على النطاق والنموذج المرتبط بها.','We offer websites, apps, stores, systems, UI/UX and brand design, marketing, operations and automation. Explore a service for its scope and illustrative demo.'),links:[{href:'/services',label:t('جميع الخدمات','All services')},contact]};
  return {mode:'local',answer:t('أنا مساعد معلومات محلي أجيب من خدمات الموقع وأسئلته الشائعة. لا أستطيع تأكيد تفاصيل خارجها أو تقديم عرض سعر. أرسل سؤالك للفريق لمراجعته.','I’m a local information assistant using this site’s services and FAQ. I can’t verify information outside that content or provide a quotation. Send your question to the team for review.'),links:[{href:'/faq',label:t('الأسئلة الشائعة','FAQ')},contact]};
}
