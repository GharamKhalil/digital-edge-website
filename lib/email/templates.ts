// قوالب رسائل البريد إلى المالكة: طلب مشروع، رسالة تواصل، رسالة من المساعد، واستفسارات الروبوت.
// كل قيمة من العميل تمر بالتهريب قبل دخول HTML. العناوين ثنائية اللغة (العربية ثم الإنجليزية) لسهولة القراءة.
import {cleanText, escapeHtml, headerValue, multilineHtml} from './escape';

export const BRAND_NAME = 'Manufacturing Edge';
export type Bilingual = {ar: string; en: string};
export type TranscriptLine = {role: 'user' | 'assistant'; text: string};
export type EmailAttachment = {filename: string; content: string};
export type OutgoingEmail = {subject: string; html: string; text: string; replyTo?: string; attachments?: EmailAttachment[]; idempotencyKey?: string};

type Row = {label: Bilingual; value: string};
type Section = {title: Bilingual; rows?: Row[]; text?: string; transcript?: TranscriptLine[]};
type EmailDocument = {subject: string; heading: Bilingual; intro?: Bilingual; sections: Section[]};

const label = (ar: string, en: string): Bilingual => ({ar, en});

/** وقت الإرسال بتوقيت الرياض مع صيغة ISO للمرجع. */
export function formatSubmittedAt(date: Date): string {
  const iso = date.toISOString();
  try {
    const local = new Intl.DateTimeFormat('en-GB', {timeZone: 'Asia/Riyadh', dateStyle: 'full', timeStyle: 'medium'}).format(date);
    return `${local} (Asia/Riyadh) — ${iso}`;
  } catch {
    return iso;
  }
}

function renderHtml(doc: EmailDocument): string {
  const head = (text: Bilingual, tag: 'h1' | 'h2') =>
    `<${tag} style="margin:0 0 4px;font-size:${tag === 'h1' ? 20 : 16}px;color:#0b1f33">${escapeHtml(text.ar)}</${tag}>` +
    `<div style="margin:0 0 14px;font-size:13px;color:#5b6b7b" dir="ltr">${escapeHtml(text.en)}</div>`;
  const rows = (items: Row[]) => '<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse">' +
    items.map(row => '<tr>' +
      `<td style="width:34%;padding:9px 10px;border-bottom:1px solid #e6ebf0;vertical-align:top;font-size:13px;color:#0b1f33"><strong>${escapeHtml(row.label.ar)}</strong><br><span style="color:#5b6b7b" dir="ltr">${escapeHtml(row.label.en)}</span></td>` +
      `<td dir="auto" style="padding:9px 10px;border-bottom:1px solid #e6ebf0;vertical-align:top;font-size:14px;color:#14212e;word-break:break-word">${row.value ? multilineHtml(row.value) : '—'}</td>` +
      '</tr>').join('') + '</table>';
  const transcript = (lines: TranscriptLine[]) => lines.map(line =>
    `<div dir="auto" style="margin:0 0 8px;padding:9px 12px;border-radius:10px;font-size:14px;line-height:1.6;background:${line.role === 'user' ? '#fff3e8' : '#eef3f8'}">` +
    `<strong style="font-size:12px;color:#5b6b7b">${line.role === 'user' ? 'العميل / Customer' : 'المساعد / Assistant'}</strong><br>${multilineHtml(line.text)}</div>`).join('');
  const sections = doc.sections.map(section => '<div style="margin:22px 0 0">' + head(section.title, 'h2') +
    (section.rows ? rows(section.rows) : '') +
    (section.text ? `<div dir="auto" style="padding:12px 14px;background:#f6f8fa;border-radius:10px;font-size:14px;line-height:1.7;color:#14212e;white-space:normal">${multilineHtml(section.text)}</div>` : '') +
    (section.transcript ? transcript(section.transcript) : '') + '</div>').join('');
  return '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>' +
    '<body style="margin:0;padding:24px;background:#eef1f4;font-family:Tahoma,Arial,sans-serif">' +
    '<div style="max-width:680px;margin:auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #dde3e9">' +
    `<div style="background:#071827;color:#ffffff;padding:16px 22px;font-size:14px;letter-spacing:.5px" dir="ltr"><strong>${escapeHtml(BRAND_NAME)}</strong> · Digital Edge</div>` +
    '<div style="padding:22px">' + head(doc.heading, 'h1') +
    (doc.intro ? `<p style="margin:0;font-size:14px;line-height:1.7;color:#334455">${escapeHtml(doc.intro.ar)}<br><span dir="ltr" style="color:#5b6b7b">${escapeHtml(doc.intro.en)}</span></p>` : '') +
    sections + '</div>' +
    '<div style="padding:14px 22px;background:#f6f8fa;font-size:12px;color:#6b7b8b">أُرسلت هذه الرسالة تلقائيًا من نماذج الموقع. يمكنك الرد مباشرة للوصول إلى العميل إذا كان بريده مرفقًا.<br><span dir="ltr">Sent automatically by the website. Reply to reach the customer when their email is included.</span></div>' +
    '</div></body></html>';
}

function renderText(doc: EmailDocument): string {
  const lines = [`${doc.heading.ar} / ${doc.heading.en}`, '='.repeat(40)];
  if (doc.intro) lines.push(doc.intro.ar, doc.intro.en);
  for (const section of doc.sections) {
    lines.push('', `## ${section.title.ar} / ${section.title.en}`);
    for (const row of section.rows ?? []) lines.push(`${row.label.ar} / ${row.label.en}: ${row.value || '—'}`);
    if (section.text) lines.push(section.text);
    for (const line of section.transcript ?? []) lines.push(`${line.role === 'user' ? 'Customer' : 'Assistant'}: ${line.text}`);
  }
  lines.push('', `— ${BRAND_NAME} website`);
  return lines.join('\n');
}

function finalize(doc: EmailDocument, extra: Partial<OutgoingEmail> = {}): OutgoingEmail {
  return {subject: headerValue(doc.subject, 200), html: renderHtml(doc), text: renderText(doc), ...extra};
}

const both = (value?: Bilingual) => value ? `${value.ar} / ${value.en}` : '';
const languageName = (lang: 'ar' | 'en') => lang === 'ar' ? 'العربية / Arabic' : 'الإنجليزية / English';

export type InquiryKind = 'project' | 'contact' | 'team';
export type InquiryEmailInput = {
  kind: InquiryKind;
  id: string;
  submittedAt: Date;
  lang: 'ar' | 'en';
  name: string;
  email: string;
  phone?: string;
  company?: string;
  service: Bilingual;
  details: string;
  audience?: Bilingual;
  stage?: Bilingual;
  features?: Bilingual[];
  budget?: string;
  timeline?: string;
  reference?: string;
  attachmentName?: string;
  transcript?: TranscriptLine[];
};

const inquiryTitles: Record<InquiryKind, {subject: string; heading: Bilingual}> = {
  project: {subject: `New Project Request - ${BRAND_NAME}`, heading: label('طلب مشروع جديد', 'New project request')},
  contact: {subject: `New Contact Message - ${BRAND_NAME}`, heading: label('رسالة تواصل جديدة', 'New contact message')},
  team: {subject: `New Message from the Website Assistant - ${BRAND_NAME}`, heading: label('رسالة جديدة عبر المساعد', 'New message via the website assistant')},
};

export function inquiryEmail(input: InquiryEmailInput, attachments?: EmailAttachment[]): OutgoingEmail {
  const title = inquiryTitles[input.kind];
  const name = cleanText(input.name, 120);
  const client: Row[] = [
    {label: label('الاسم', 'Name'), value: name},
    {label: label('البريد الإلكتروني', 'Email'), value: cleanText(input.email, 200)},
    {label: label('رقم التواصل', 'Phone'), value: cleanText(input.phone ?? '', 40)},
    {label: label('المنشأة', 'Organization'), value: cleanText(input.company ?? '', 150)},
  ];
  const request: Row[] = [
    {label: label('الخدمة المطلوبة', 'Requested service'), value: both(input.service)},
  ];
  if (input.kind === 'project') {
    request.push(
      {label: label('نوع المشروع', 'Project type'), value: both(input.stage)},
      {label: label('الجمهور المستهدف', 'Target users'), value: both(input.audience)},
      {label: label('الوظائف المطلوبة', 'Requested features'), value: (input.features ?? []).map(both).join('\n')},
      {label: label('الميزانية', 'Budget'), value: cleanText(input.budget ?? '', 100)},
      {label: label('المدة الزمنية', 'Timeline'), value: cleanText(input.timeline ?? '', 100)},
    );
  }
  if (input.reference) request.push({label: label('المرجع', 'Reference'), value: cleanText(input.reference, 120)});
  if (input.attachmentName) request.push({label: label('المرفق', 'Attachment'), value: cleanText(input.attachmentName, 150) + ' (مرفق بهذه الرسالة / attached to this email)'});
  const meta: Row[] = [
    {label: label('رقم الطلب', 'Reference ID'), value: input.id},
    {label: label('تاريخ ووقت الإرسال', 'Submitted at'), value: formatSubmittedAt(input.submittedAt)},
    {label: label('لغة الموقع', 'Site language'), value: languageName(input.lang)},
  ];
  const sections: Section[] = [
    {title: label('بيانات العميل', 'Customer details'), rows: client},
    {title: label('تفاصيل الطلب', 'Request details'), rows: request},
    {title: input.kind === 'project' ? label('وصف المشروع', 'Project description') : label('نص الرسالة', 'Message'), text: cleanText(input.details, 8000)},
  ];
  if (input.transcript?.length) sections.push({title: label('سجل المحادثة مع المساعد', 'Assistant conversation'), transcript: input.transcript.map(line => ({role: line.role, text: cleanText(line.text, 1200)}))});
  sections.push({title: label('معلومات الإرسال', 'Submission info'), rows: meta});
  return finalize({subject: `${title.subject} (${name})`, heading: title.heading, sections}, {replyTo: input.email, attachments, idempotencyKey: 'inquiry/' + input.id});
}

export type ChatEmailReason = 'unanswered' | 'lead' | 'contact' | 'message';
export type ChatEmailInput = {
  reason: ChatEmailReason;
  conversationId: string;
  messageId: string;
  submittedAt: Date;
  lang: 'ar' | 'en';
  topic?: Bilingual;
  question: string;
  answer?: string;
  transcript: TranscriptLine[];
  contacts: {emails: string[]; phones: string[]};
  page?: string;
};

const chatTitles: Record<ChatEmailReason, {subject: string; heading: Bilingual}> = {
  unanswered: {subject: `Unanswered Chatbot Question - ${BRAND_NAME}`, heading: label('سؤال لم يجد له المساعد إجابة', 'A question the assistant could not answer')},
  lead: {subject: `Chatbot Project Inquiry - ${BRAND_NAME}`, heading: label('استفسار مشروع عبر المساعد', 'Project inquiry via the assistant')},
  contact: {subject: `Chatbot Inquiry with Contact Details - ${BRAND_NAME}`, heading: label('استفسار عبر المساعد مع بيانات تواصل', 'Assistant inquiry with contact details')},
  message: {subject: `New Chatbot Message - ${BRAND_NAME}`, heading: label('رسالة جديدة للمساعد', 'New assistant message')},
};

export function chatEmail(input: ChatEmailInput): OutgoingEmail {
  const title = chatTitles[input.reason];
  const intro = input.reason === 'unanswered'
    ? label('أضيفي إجابة هذا السؤال إلى قاعدة المعرفة (knowledge-base) ليجيب عنه المساعد مستقبلًا.', 'Add an answer to the knowledge base so the assistant can answer it next time.')
    : undefined;
  const contacts = [...input.contacts.emails, ...input.contacts.phones].map(value => cleanText(value, 120));
  const sections: Section[] = [
    {title: label('سؤال العميل', 'Customer question'), text: cleanText(input.question, 1200)},
    {title: label('إجابة المساعد', 'Assistant reply'), text: input.answer ? cleanText(input.answer, 4000) : 'لم يجد المساعد إجابة موثوقة / No reliable answer found'},
    {title: label('تفاصيل المحادثة', 'Conversation details'), rows: [
      {label: label('الموضوع', 'Topic'), value: both(input.topic)},
      {label: label('بيانات التواصل التي قدمها العميل', 'Contact details shared by the customer'), value: contacts.join('\n') || 'لم يقدّم العميل بيانات تواصل / None provided'},
      {label: label('تاريخ ووقت الرسالة', 'Message time'), value: formatSubmittedAt(input.submittedAt)},
      {label: label('اللغة المستخدمة', 'Language'), value: languageName(input.lang)},
      {label: label('الصفحة', 'Page'), value: cleanText(input.page ?? '', 300)},
      {label: label('رقم المحادثة', 'Conversation ID'), value: input.conversationId},
    ]},
  ];
  if (input.transcript.length) sections.push({title: label('سجل المحادثة', 'Conversation history'), transcript: input.transcript.map(line => ({role: line.role, text: cleanText(line.text, 1200)}))});
  const topic = input.topic ? ` (${headerValue(input.topic.en, 60)})` : '';
  return finalize({subject: title.subject + topic, heading: title.heading, intro, sections}, {replyTo: input.contacts.emails[0], idempotencyKey: `chat/${input.conversationId}/${input.messageId}`});
}
