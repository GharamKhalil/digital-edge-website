// تحويل طلب موثّق إلى رسالة بريد ونص مختصر للوحة الإدارة. التسميات من ملفات الترجمة باللغتين.
import {services} from '../content/services';
import {dictionaries} from '../shared/site/messages';
import type {InquiryData} from './inquiry-validation';
import type {Bilingual, InquiryEmailInput} from './email/templates';

const options = {ar: dictionaries.ar.inquiry.options, en: dictionaries.en.inquiry.options};

/** اسم الخدمة باللغتين، أو null إذا لم تكن من خدمات الموقع (يرفضها الخادم). */
export function serviceLabel(slug: string): Bilingual | null {
  if (slug === 'help') return {ar: options.ar.helpChoose, en: options.en.helpChoose};
  const service = services.find(item => item.slug === slug);
  return service ? {ar: service.ar, en: service.en} : null;
}

export function inquiryEmailInput(data: InquiryData, meta: {id: string; submittedAt: Date; service: Bilingual; attachmentName?: string}): InquiryEmailInput {
  return {
    kind: data.kind,
    id: meta.id,
    submittedAt: meta.submittedAt,
    lang: data.lang,
    name: data.name,
    email: data.email,
    phone: data.phone,
    company: data.company,
    service: meta.service,
    details: data.details,
    audience: data.audience ? {ar: options.ar.audience[data.audience], en: options.en.audience[data.audience]} : undefined,
    stage: data.stage ? {ar: options.ar.stage[data.stage], en: options.en.stage[data.stage]} : undefined,
    features: data.features.map(feature => ({ar: options.ar.features[feature], en: options.en.features[feature]})),
    budget: data.budget,
    timeline: data.timeline,
    reference: data.reference,
    attachmentName: meta.attachmentName,
    transcript: data.transcript,
  };
}

/** نص الطلب كما يظهر في لوحة الإدارة (حقل details): الوصف ثم الإجابات الإضافية. */
export function inquiryAdminText(data: InquiryData): string {
  const ar = options.ar;
  const lines = [data.details, ''];
  const add = (label: string, value: string | undefined) => { if (value) lines.push(label + ': ' + value); };
  add('النوع', data.kind === 'project' ? 'طلب مشروع' : data.kind === 'team' ? 'رسالة عبر المساعد' : 'تواصل معنا');
  add('المنشأة', data.company);
  add('حالة المشروع', data.stage && ar.stage[data.stage]);
  add('الجمهور', data.audience && ar.audience[data.audience]);
  add('الوظائف', data.features.map(feature => ar.features[feature]).join('، '));
  add('الميزانية', data.budget);
  add('الموعد', data.timeline);
  add('المرجع', data.reference);
  add('لغة الموقع', data.lang === 'ar' ? 'العربية' : 'الإنجليزية');
  if (data.transcript?.length) lines.push('', 'سجل المحادثة:', ...data.transcript.map(line => (line.role === 'user' ? 'العميل: ' : 'المساعد: ') + line.text));
  return lines.join('\n').trim().slice(0, 12000);
}
