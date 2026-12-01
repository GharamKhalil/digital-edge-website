'use client';
// «إرسال رسالة للفريق» داخل نافذة المساعد: الآلية نفسها لنماذج الموقع (/api/inquiries) فتصل إلى بريد الشركة وتُحفظ في لوحة الإدارة.
// يمكن إرفاق سجل المحادثة مع المساعد بموافقة العميل، فلا يحتاج إلى إعادة كتابة ما قاله.
import Link from 'next/link';
import {useEffect, useId, useRef, useState} from 'react';
import {CheckCircle2} from 'lucide-react';
import {useSite} from '../../shared/site/Site';
import {services} from '../../content/services';
import {contactLinks} from '../../config/contact';
import {firstInvalidField, validateInquiryFields, type InquiryErrorCode, type InquiryField} from '../../lib/inquiry-validation';
import {newId} from '../../lib/uuid';
import {fieldErrorKey, serverErrorKey, submitInquiry, type FieldErrors} from '../contact/submitInquiry';

export type TeamPrefill = {message: string; transcript: {role: 'user' | 'assistant'; text: string}[]};
const EMAIL = /[^\s@<>()]+@[^\s@<>()]+\.[a-z]{2,}/i;

export default function TeamMessageForm({prefill, onBack}: {prefill: TeamPrefill; onBack: () => void}) {
  const {t, pick, href, lang, messages} = useSite();
  const labels = messages.assistant.team;
  const id = useId(); const errorRef = useRef<HTMLParagraphElement>(null); const successRef = useRef<HTMLDivElement>(null); const formRef = useRef<HTMLFormElement>(null);
  const lock = useRef(false); const submissionId = useRef(''); const openedAt = useRef(0);
  const [fields, setFields] = useState({name: '', email: '', phone: '', service: 'help', details: '', consent: false, website: ''});
  const [includeTranscript, setIncludeTranscript] = useState(true);
  const [sending, setSending] = useState(false); const [errors, setErrors] = useState<FieldErrors>({}); const [error, setError] = useState(''); const [errorCode, setErrorCode] = useState<InquiryErrorCode | 'connection' | ''>('');
  const [receipt, setReceipt] = useState('');
  // سؤال حُوِّل من المحادثة: يُكتب في الرسالة، ويُقترح البريد إن كان العميل قد كتبه في المحادثة.
  const [previousPrefill, setPreviousPrefill] = useState(prefill);
  if (previousPrefill !== prefill) {
    setPreviousPrefill(prefill);
    const sharedEmail = prefill.transcript.filter(line => line.role === 'user').map(line => EMAIL.exec(line.text)?.[0]).find(Boolean);
    setFields(previous => ({...previous, details: previous.details || prefill.message, email: previous.email || sharedEmail || ''}));
  }
  useEffect(() => { openedAt.current = Date.now(); }, []);
  useEffect(() => { if (error && errorCode) errorRef.current?.focus(); }, [error, errorCode]);
  useEffect(() => { if (receipt) successRef.current?.focus(); }, [receipt]);
  function update(key: keyof typeof fields, value: string | boolean) {
    setFields(previous => ({...previous, [key]: value}));
    if (key in errors) setErrors(previous => { const next = {...previous}; delete next[key as InquiryField]; return next; });
  }
  const describe = (field: InquiryField) => errors[field] ? `${id}-${field}-error` : undefined;
  const fieldError = (field: InquiryField) => errors[field] ? <span className="field-error" id={`${id}-${field}-error`}>{t(fieldErrorKey(field, errors[field]!))}</span> : null;
  async function send(event: React.FormEvent) {
    event.preventDefault(); if (lock.current) return; setError(''); setErrorCode('');
    const found = validateInquiryFields(fields, ['name', 'email', 'phone', 'service', 'details', 'consent']);
    const first = firstInvalidField(found);
    if (first) { setErrors(found); setError(t('inquiry.fieldErrors.summary')); requestAnimationFrame(() => Array.from(formRef.current?.querySelectorAll<HTMLElement>('[data-field]') ?? []).find(element => found[element.dataset.field as InquiryField])?.focus()); return; }
    setErrors({});
    lock.current = true; setSending(true);
    submissionId.current ||= newId();
    const transcript = includeTranscript ? prefill.transcript.slice(-20).map(line => ({role: line.role, text: line.text.slice(0, 1200)})) : [];
    const outcome = await submitInquiry({
      kind: 'team', submissionId: submissionId.current, lang, elapsedMs: Date.now() - openedAt.current,
      name: fields.name, email: fields.email, phone: fields.phone, service: fields.service, details: fields.details, consent: fields.consent, website: fields.website,
      ...(transcript.length ? {transcript} : {}),
    });
    lock.current = false; setSending(false);
    if (outcome.ok) { setReceipt(outcome.id); return; }
    setErrorCode(outcome.code);
    if (outcome.fields && firstInvalidField(outcome.fields)) setErrors(outcome.fields);
    setError(t(serverErrorKey(outcome.code)));
  }
  function another() {
    submissionId.current = ''; openedAt.current = Date.now(); setReceipt('');
    setFields(previous => ({...previous, details: '', consent: false}));
  }
  if (receipt) return <div className="team-message-success" ref={successRef} tabIndex={-1} role="status"><CheckCircle2 size={36}/><h3>{labels.successTitle}</h3><p>{labels.successText}</p><small>{labels.reference}</small><code dir="ltr">{receipt}</code>
    <div className="team-success-actions"><button type="button" className="btn secondary" onClick={onBack}>{labels.backToChat}</button><button type="button" className="text-link" onClick={another}>{labels.another}</button></div></div>;
  const required = <span className="required-mark" aria-hidden="true">*</span>;
  return <form ref={formRef} className="team-message-form" onSubmit={send} noValidate aria-busy={sending} aria-describedby={error ? id + '-error' : undefined}>
    <p>{labels.intro}</p>
    <fieldset disabled={sending}>
      <label htmlFor={id + '-name'}><span>{labels.name} {required}</span><input data-field="name" id={id + '-name'} value={fields.name} autoComplete="name" minLength={2} maxLength={120} required aria-required="true" aria-invalid={!!errors.name} aria-describedby={describe('name')} onChange={event => update('name', event.target.value)}/>{fieldError('name')}</label>
      <label htmlFor={id + '-email'}><span>{labels.email} {required}</span><input data-field="email" id={id + '-email'} type="email" dir="ltr" value={fields.email} autoComplete="email" maxLength={200} required aria-required="true" aria-invalid={!!errors.email} aria-describedby={describe('email')} onChange={event => update('email', event.target.value)}/>{fieldError('email')}</label>
      <label htmlFor={id + '-phone'}><span>{labels.phone}</span><input data-field="phone" id={id + '-phone'} type="tel" dir="ltr" inputMode="tel" value={fields.phone} autoComplete="tel" maxLength={40} aria-invalid={!!errors.phone} aria-describedby={describe('phone')} onChange={event => update('phone', event.target.value)}/>{fieldError('phone')}</label>
      <label htmlFor={id + '-service'}><span>{labels.service} {required}</span><select data-field="service" id={id + '-service'} value={fields.service} required aria-required="true" aria-invalid={!!errors.service} aria-describedby={describe('service')} onChange={event => update('service', event.target.value)}><option value="help">{messages.inquiry.options.helpChoose}</option>{services.map(service => <option key={service.slug} value={service.slug}>{pick(service.ar, service.en)}</option>)}</select>{fieldError('service')}</label>
      <label htmlFor={id + '-message'}><span>{labels.message} {required}</span><textarea data-field="details" id={id + '-message'} dir="auto" value={fields.details} rows={4} minLength={10} maxLength={3000} required aria-required="true" aria-invalid={!!errors.details} aria-describedby={describe('details')} onChange={event => update('details', event.target.value)}/>{fieldError('details')}</label>
      {prefill.transcript.length > 0 && <label className="consent"><input type="checkbox" checked={includeTranscript} onChange={event => setIncludeTranscript(event.target.checked)}/><span>{labels.includeTranscript}</span></label>}
      <label className="honeypot" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={fields.website} onChange={event => update('website', event.target.value)}/></label>
      <label className="consent"><input data-field="consent" type="checkbox" checked={fields.consent} required aria-required="true" aria-invalid={!!errors.consent} aria-describedby={describe('consent')} onChange={event => update('consent', event.target.checked)}/><span>{labels.consent} <Link href={href('/legal/privacy')}>{labels.privacyPolicy}</Link>. {required}</span></label>
      {fieldError('consent')}
      {error && <div className="form-error-box"><p id={id + '-error'} ref={errorRef} tabIndex={-1} className="form-error" role="alert">{error}</p>
        {['email_unavailable', 'delivery_failed', 'rate_limit', 'connection', 'save_failed'].includes(errorCode) && <p className="form-fallback">{contactLinks().filter(link => ['whatsapp', 'email', 'phone'].includes(link.id)).map(link => <a key={link.id} className="text-link" href={link.href} {...(link.external ? {target: '_blank', rel: 'noopener noreferrer'} : {})}>{pick(link.label[0], link.label[1])}</a>)}</p>}</div>}
      <button className="btn" type="submit" disabled={sending}>{sending ? labels.sending : errorCode ? labels.retry : labels.send}</button>
    </fieldset>
  </form>;
}
