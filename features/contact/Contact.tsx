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
  const { t, messages } = useSite();
  const channels=contactLinks();
  return <>
    <PageHero label={builder ? t('contact.page.startProject') : t('contact.page.contactUs')} title={builder ? t('contact.page.ideaClearSteps') : t('contact.page.letSDiscussNext')} desc={builder ? t('contact.page.chooseServiceDescribeNeeds') : t('contact.page.tellUsWhatWant')} />
    <section className="container section contact-layout">
      <aside>
        <h2>
          {t('contact.page.whatHappensNext')}
        </h2>
        <p>
          {t('contact.page.reviewNeedsBeforeProposing')}
        </p>
        <ul className="contact-next">
          {messages.contact.page.nextSteps.map(step => <li key={step}>
            <Check size={18} />
            {step}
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
          {t('contact.page.whatsapp')}
        </a>}
        <p className="contact-note">
          {t('contact.page.submittingInquiryQuotationDelivery')}
        </p>
        <Button to="/faq" secondary>
          {t('contact.page.haveQuestion')}
        </Button>
      </aside>
      <InquiryForm builder={builder} />
    </section>
  </>;
}
