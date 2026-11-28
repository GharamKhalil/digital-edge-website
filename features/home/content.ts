// محتوى الرئيسية فقط. يمكن تعديل النص العربي والإنجليزي هنا.
export { serviceGroups as expertiseGroups } from '../../content/service-groups';
import { services } from '../../content/services';
// الخدمات الست المعروضة في قسمي الخدمات والمعرض الرأسي بالرئيسية (لكل منها رسم خاص). كانت في slider/content.ts
// قبل إعادة بناء واجهة البداية في المرحلة 06، وتُراجع مع أقسام الرئيسية في المرحلة 07.
export const featuredServices = ['websites', 'mobile-apps', 'ecommerce', 'business-systems', 'design', 'automation-ai'].map(slug => services.find(service => service.slug === slug)!);
export const homeGoals = [['أبدأ بفكرة جديدة', 'Start a new idea', 'نرتّب احتياجك ونحدّد نسخة أولى تناسب مشروعك.', 'Shape the need and define a practical first version.', '/project-builder'], ['أطوّر موقعًا أو تطبيقًا', 'Improve a website or app', 'نراجع التجربة الحالية ونحدّد فرص التحسين.', 'Review the current experience and identify improvements.', '/services/websites'], ['أنظّم عملي وأؤتمته', 'Organize and automate', 'نربط البيانات والإجراءات لتقليل المتابعة اليدوية.', 'Connect data and processes to reduce manual follow-up.', '/services/automation-ai']];
