'use client';
// النماذج ومصدر بيانات التواصل محفوظان؛ لا نعرض روابط فارغة.
import { Check, Mail, Phone } from 'lucide-react';
import { useSite, PageHero, Button } from '../../shared/site/Site';
import { company } from '../../config/company';
import {contactLinks} from '../../config/contact';
import { InquiryForm } from './InquiryForm';
export function Contact({ builder = false }: {
  builder?: boolean;
}) {
  const { t } = useSite();
  const channels=contactLinks();
  return <>
    <PageHero label={builder ? t('ابدأ مشروعك', 'START A PROJECT') : t('تواصل معنا', 'CONTACT US')} title={builder ? t('فكرتك، بخطوات واضحة', 'Your idea, in clear steps') : t('لنناقش مشروعك القادم', 'Let’s discuss your next project')} desc={builder ? t('اختر الخدمة، وضّح الاحتياج، ثم أرسل ملخصك ووسيلة التواصل. الميزانية والموعد اختياريان.', 'Choose a service, describe your needs and send your brief with contact details. Budget and timing are optional.') : t('أخبرنا بما تريد تحقيقه. نراجع طلبك ونتواصل معك لمناقشة النطاق والخطوة التالية.', 'Tell us what you want to achieve. We’ll review your inquiry and discuss scope and the next step.')} />
    <section className="container section contact-layout">
      <aside>
        <h2>
          {t('ما الخطوة التالية؟', 'What happens next?')}
        </h2>
        <p>
          {t('نبدأ بمراجعة احتياجك قبل اقتراح التنفيذ أو تحديد التكلفة والمدة.', 'We review your needs before proposing implementation or defining cost and timing.')}
        </p>
        <ul className="contact-next">
          {[['نراجع الفكرة والخدمة المطلوبة.', 'Review your idea and requested service.'], ['نناقش المتطلبات ونوضّح الأسئلة.', 'Discuss requirements and clarify questions.'], ['نحدّد نطاقًا وخطوة تالية مناسبة.', 'Define a scope and a practical next step.']].map(([ar, en]) => <li key={en}>
            <Check size={18} />
            {t(ar, en)}
          </li>)}
        </ul>
        {company.email && <a href={'mailto:' + company.email} className="contact-real">
          <Mail size={18} />
          {company.email}
        </a>}
        {company.phone && <a href={channels.find(link=>link.id==='phone')?.href} className="contact-real">
          <Phone size={18} />
          <span dir="ltr">
            {company.phone}
          </span>
        </a>}
        {company.whatsapp && <a href={channels.find(link=>link.id==='whatsapp')?.href} className="text-link" target="_blank" rel="noopener noreferrer">
          {t('واتساب', 'WhatsApp')}
        </a>}
        <p className="contact-note">
          {t('إرسال الطلب ليس عرض سعر أو التزامًا بالتنفيذ. بياناتك تستخدم لمراجعة الطلب والتواصل بشأنه.', 'Submitting an inquiry is not a quotation or delivery commitment. Your details are used to review and respond to your inquiry.')}
        </p>
        <Button to="/faq" secondary>
          {t('لديك سؤال؟', 'Have a question?')}
        </Button>
      </aside>
      <InquiryForm builder={builder} />
    </section>
  </>;
}
