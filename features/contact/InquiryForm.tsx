// features/contact/InquiryForm.tsx — نموذج «ابدأ مشروعك» (أربع خطوات) ونموذج «تواصل معنا». النصوص في locales تحت inquiry.
// الإرسال إلى /api/inquiries: تحقق في المتصفح ثم في الخادم، حفظ في لوحة الإدارة، وبريد إلى الفريق. النجاح يظهر فقط بعد تأكيد الخادم.
'use client';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, RotateCcw, Upload, X } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useId, useRef, useState } from 'react';
import { Button, Eyebrow, useSite } from '../../components/site';
import { services } from '../../content/services';
import { normalizeServiceId } from '../../content/catalog/services';
import { contactLinks } from '../../config/contact';
import { AUDIENCES, AUTOMATION_FEATURES, GENERAL_FEATURES, MAX_ATTACHMENT_BYTES, firstInvalidField, validateInquiryFields, type Audience, type Feature, type InquiryErrorCode, type InquiryField, type ProjectStage } from '../../lib/inquiry-validation';
import { newId } from '../../lib/uuid';
import { fieldErrorKey, serverErrorKey, submitInquiry, type FieldErrors } from './submitInquiry';

type Status = 'idle' | 'sending' | 'success' | 'error';
/** الحقول التي تُفحص في كل خطوة من نموذج المشروع. */
const STEP_FIELDS: InquiryField[][] = [['service'], ['details'], ['name', 'email', 'phone'], ['consent']];
const stepOf = (field: InquiryField) => STEP_FIELDS.findIndex(fields => fields.includes(field));

export function InquiryForm({ builder }: {
  builder: boolean;
}) {
  const { t, pick, href, lang, messages } = useSite();
  const labels = messages.inquiry.labels;
  const options = messages.inquiry.options;
  const formId = useId();
  const errorRef = useRef<HTMLParagraphElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const sending = useRef(false);
  // رقم ثابت للطلب حتى ينجح: إعادة المحاولة لا تكرر الحفظ ولا البريد.
  const submissionId = useRef('');
  const openedAt = useRef(0);
  const params = useSearchParams();
  const [step, setStep] = useState(0);
  // الروابط القديمة (مثل ?service=accounting) تُطبَّع إلى الخدمة الحالية.
  const requestedService = normalizeServiceId(params.get('service'));
  const [service, setService] = useState<string>(requestedService ?? '');
  // يرافق اقتراح أداة الرئيسية العميل إلى النموذج، بما في ذلك التنقل داخل التطبيق.
  const [previousRequestedService, setPreviousRequestedService] = useState(requestedService);
  if (previousRequestedService !== requestedService) {
    setPreviousRequestedService(requestedService);
    if (requestedService) setService(requestedService);
  }
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [org, setOrg] = useState('');
  const [details, setDetails] = useState('');
  const [audience, setAudience] = useState<Audience | ''>('');
  const [features, setFeatures] = useState<Feature[]>([]);
  const [budget, setBudget] = useState('');
  const [timing, setTiming] = useState('');
  const [stage, setStage] = useState<ProjectStage>('new');
  const [consent, setConsent] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [honeypot, setHoneypot] = useState('');
  const [optionalOpen, setOptionalOpen] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [error, setError] = useState('');
  const [errorCode, setErrorCode] = useState<InquiryErrorCode | 'connection' | ''>('');
  const [receipt, setReceipt] = useState<{ id: string; delivery: 'sent' | 'logged' } | null>(null);
  const featureList: readonly Feature[] = service === 'automation-ai' ? AUTOMATION_FEATURES : GENERAL_FEATURES;
  const serviceName = services.find(s => s.slug === service);
  const values = { service, details, name, email, phone, consent };
  useEffect(() => { openedAt.current = Date.now(); }, []);
  // أخطاء الخادم تأخذ التركيز؛ أخطاء الحقول يذهب التركيز فيها إلى أول حقل يحتاج تصحيحًا.
  useEffect(() => { if (error && errorCode) errorRef.current?.focus(); }, [error, errorCode]);
  useEffect(() => { if (builder && step > 0) headingRef.current?.focus(); }, [step, builder]);
  useEffect(() => { if (status === 'success') successRef.current?.focus(); }, [status]);

  const message = (field: InquiryField) => errors[field] ? t(fieldErrorKey(field, errors[field]!)) : '';
  const describe = (field: InquiryField) => errors[field] ? `${formId}-${field}-error` : undefined;
  const fieldError = (field: InquiryField) => errors[field] ? <span className="field-error" id={`${formId}-${field}-error`}>{message(field)}</span> : null;
  /** يعرض أخطاء الحقول وينقل التركيز إلى أول حقل يحتاج تصحيحًا. */
  function showFieldErrors(found: FieldErrors) {
    setErrors(found);
    const first = firstInvalidField(found);
    if (!first) return;
    if (builder) setStep(stepOf(first));
    if (!builder && found.phone) setOptionalOpen(true);
    // أول حقل خاطئ بترتيب ظهوره في الصفحة.
    requestAnimationFrame(() => Array.from(formRef.current?.querySelectorAll<HTMLElement>('[data-field]') ?? []).find(element => found[element.dataset.field as InquiryField])?.focus());
  }
  function clearError(field: InquiryField) {
    if (errors[field]) setErrors(previous => { const next = { ...previous }; delete next[field]; return next; });
  }
  function next() {
    setError('');
    const found = validateInquiryFields(values, STEP_FIELDS[step]);
    if (firstInvalidField(found)) { showFieldErrors(found); return; }
    setErrors({});
    setStep(s => s + 1);
  }
  function reset() {
    submissionId.current = '';
    openedAt.current = Date.now();
    setStep(0); setDetails(''); setFeatures([]); setBudget(''); setTiming(''); setAudience(''); setStage('new');
    setFile(null); setConsent(false); setErrors({}); setError(''); setErrorCode(''); setReceipt(null); setStatus('idle');
  }
  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (sending.current) return;
    if (builder && step < 3) { next(); return; }
    setError(''); setErrorCode('');
    const found = validateInquiryFields(values, ['service', 'details', 'name', 'email', 'phone', 'consent']);
    if (firstInvalidField(found)) { showFieldErrors(found); setError(t('inquiry.fieldErrors.summary')); return; }
    setErrors({});
    sending.current = true;
    setStatus('sending');
    submissionId.current ||= newId();
    const reference = params.get('reference') || params.get('solution') || '';
    const outcome = await submitInquiry({
      kind: builder ? 'project' : 'contact', submissionId: submissionId.current, lang, elapsedMs: Date.now() - openedAt.current,
      name, email, phone, company: org, service, details, consent, website: honeypot,
      ...(builder ? { audience: audience || undefined, stage, features: features.filter(f => featureList.includes(f)), budget, timeline: timing } : {}),
      ...(/^[\w-]{1,120}$/.test(reference) ? { reference } : {}),
    }, file);
    sending.current = false;
    if (outcome.ok) {
      setReceipt({ id: outcome.id, delivery: outcome.delivery });
      setStatus('success');
      return;
    }
    setStatus('error');
    setErrorCode(outcome.code);
    if (outcome.fields && firstInvalidField(outcome.fields)) showFieldErrors(outcome.fields);
    setError(t(serverErrorKey(outcome.code)));
  }
  const required = <span className="required-mark" aria-hidden="true">*</span>;
  const attach = <div className="upload-wrap">
    <label className="upload-field">
      <Upload size={20} />
      <span>
        {file ? file.name : t('inquiry.form.attachment')}
        <small>PDF / PNG / JPG · 2 MB</small>
      </span>
      <input type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={e => {
        const f = e.target.files?.[0];
        if (f && f.size > MAX_ATTACHMENT_BYTES) { setError(t('inquiry.errors.file_size')); e.target.value = ''; setFile(null); return; }
        if (f && !/\.(pdf|png|jpe?g)$/i.test(f.name)) { setError(t('inquiry.errors.file_type')); e.target.value = ''; setFile(null); return; }
        setError('');
        setFile(f || null);
      }} />
    </label>
    {file && <button type="button" className="upload-remove" onClick={() => setFile(null)} aria-label={t('inquiry.form.attachmentRemove')}><X size={16} /></button>}
  </div>;
  const nameField = <label>
    <span>{labels.name} {required}</span>
    <input data-field="name" autoComplete="name" minLength={2} required aria-required="true" maxLength={120} value={name} aria-invalid={!!errors.name} aria-describedby={describe('name')} onChange={e => { setName(e.target.value); clearError('name'); }} />
    {fieldError('name')}
  </label>;
  const emailField = <label>
    <span>{labels.email} {required}</span>
    <input data-field="email" type="email" dir="ltr" autoComplete="email" required aria-required="true" maxLength={200} value={email} aria-invalid={!!errors.email} aria-describedby={describe('email')} onChange={e => { setEmail(e.target.value); clearError('email'); }} />
    {fieldError('email')}
  </label>;
  const phoneField = <label>
    <span>{labels.phone}</span>
    <input data-field="phone" type="tel" dir="ltr" autoComplete="tel" inputMode="tel" maxLength={40} value={phone} aria-invalid={!!errors.phone} aria-describedby={describe('phone')} onChange={e => { setPhone(e.target.value); clearError('phone'); }} />
    {fieldError('phone')}
  </label>;
  const orgField = <label>
    <span>{labels.organization}</span>
    <input autoComplete="organization" maxLength={150} value={org} onChange={e => setOrg(e.target.value)} />
  </label>;

  if (status === 'success' && receipt)
    return <div ref={successRef} tabIndex={-1} className="inquiry-form success-form" role="status">
      <CheckCircle2 size={58} />
      <Eyebrow>{t('inquiry.form.successEyebrow')}</Eyebrow>
      <h2>{builder ? t('inquiry.form.successProjectTitle') : t('inquiry.form.successContactTitle')}</h2>
      <p>{t('inquiry.form.successText')}</p>
      {receipt.delivery === 'logged' && <p className="form-dev-note">{t('inquiry.form.successLogged')}</p>}
      <small>{t('inquiry.form.reference')}</small>
      <code dir="ltr">{receipt.id}</code>
      <div className="form-actions success-actions">
        <Button to="/work">{labels.exploreWork}</Button>
        <button type="button" className="btn secondary" onClick={reset}>{t('inquiry.form.newRequest')}</button>
      </div>
    </div>;
  const Forward = lang === 'ar' ? ArrowLeft : ArrowRight;
  return <form ref={formRef} className="inquiry-form" onSubmit={send} noValidate aria-busy={status === 'sending'} aria-describedby={error ? formId + '-error' : undefined}>
    <fieldset className="inquiry-fields" disabled={status === 'sending'}>
      {builder && <>
        <div className="builder-progress">
          {labels.headings.map((h, i) => <button type="button" disabled={i > step} aria-current={i === step ? 'step' : undefined} onClick={() => { setStep(i); setError(''); setErrors({}); }} className={i === step ? 'active' : i < step ? 'done' : ''} key={i} aria-label={h}>
            {i < step ? <Check size={14} /> : i + 1}
          </button>)}
        </div>
        <small>{t('inquiry.labels.step', { current: step + 1, total: 4 })}</small>
        <h2 ref={headingRef} tabIndex={-1}>{labels.headings[step]}</h2>
      </>}
      {(!builder || step < 3) && <p className="required-note">{t('inquiry.form.requiredNote')}</p>}
      {!builder && <div className="form-stack">{nameField}{emailField}</div>}
      {(!builder || step === 0) && <>
        <label>
          <span>{labels.service} {required}</span>
          <select data-field="service" required aria-required="true" value={service} aria-invalid={!!errors.service} aria-describedby={describe('service')} onChange={e => { setService(e.target.value); clearError('service'); }}>
            <option value="">{labels.chooseService}</option>
            {services.map(s => <option key={s.slug} value={s.slug}>{pick(s.ar, s.en)}</option>)}
            <option value="help">{options.helpChoose}</option>
          </select>
          {fieldError('service')}
        </label>
        {builder && <>
          <label>
            <span>{labels.whoUse}</span>
            <select value={audience} onChange={e => setAudience(e.target.value as Audience | '')}>
              <option value="">{labels.chooseAudience}</option>
              {AUDIENCES.map(id => <option key={id} value={id}>{options.audience[id]}</option>)}
            </select>
          </label>
          <fieldset>
            <legend>{labels.projectStage}</legend>
            <div className="pills">
              {(['new', 'existing'] as const).map(id => <button key={id} type="button" aria-pressed={stage === id} className={stage === id ? 'active' : ''} onClick={() => setStage(id)}>{options.stage[id]}</button>)}
            </div>
          </fieldset>
        </>}
      </>}
      {(!builder || step === 1) && <>
        {builder && <fieldset>
          <legend>{labels.initialFeatures}</legend>
          <div className="feature-choices">
            {featureList.map(f => <label key={f}>
              <input type="checkbox" checked={features.includes(f)} onChange={() => setFeatures(list => list.includes(f) ? list.filter(x => x !== f) : [...list, f])} />
              {options.features[f]}
            </label>)}
          </div>
        </fieldset>}
        <label>
          <span>{builder ? labels.details : labels.message} {required}</span>
          <textarea data-field="details" required aria-required="true" minLength={10} maxLength={7500} rows={5} value={details} aria-invalid={!!errors.details} aria-describedby={describe('details')} onChange={e => { setDetails(e.target.value); clearError('details'); }} placeholder={labels.detailsPlaceholder} />
          {fieldError('details')}
        </label>
        {builder && <div className="form-grid">
          <label>
            <span>{labels.budget}</span>
            <input value={budget} maxLength={100} onChange={e => setBudget(e.target.value)} placeholder={labels.budgetPlaceholder} />
          </label>
          <label>
            <span>{labels.timeline}</span>
            <input value={timing} maxLength={100} onChange={e => setTiming(e.target.value)} placeholder={labels.timelinePlaceholder} />
          </label>
        </div>}
        {builder && attach}
      </>}
      {builder && step === 2 && <>
        <div className="form-grid">{nameField}{orgField}</div>
        {emailField}
        {phoneField}
      </>}
      {builder && step === 3 && <div className="brief-summary">
        <dl>
          <dt>{labels.summaryService}</dt>
          <dd>{serviceName ? pick(serviceName.ar, serviceName.en) : options.helpChoose}</dd>
          <dt>{labels.summaryStage}</dt>
          <dd>{options.stage[stage]}{audience ? ' · ' + options.audience[audience] : ''}</dd>
          <dt>{labels.summaryDescription}</dt>
          <dd>{details}</dd>
          <dt>{labels.summaryFeatures}</dt>
          <dd>{features.length ? features.map(f => options.features[f]).join(lang === 'ar' ? '، ' : ', ') : '—'}</dd>
          {(budget || timing) && <><dt>{labels.summaryBudget}</dt><dd>{[budget, timing].filter(Boolean).join(' · ')}</dd></>}
          <dt>{labels.summaryContact}</dt>
          <dd>{name}{org ? ' — ' + org : ''}<br /><b dir="ltr">{email}</b>{phone && <><br /><b dir="ltr">{phone}</b></>}</dd>
        </dl>
        <p>{labels.briefNote}</p>
      </div>}
      {!builder && <details className="optional-contact" open={optionalOpen} onToggle={e => setOptionalOpen(e.currentTarget.open)}>
        <summary>{labels.additional}</summary>
        <div className="optional-contact-fields">
          {orgField}
          {phoneField}
          {attach}
        </div>
      </details>}
      <label className="honeypot" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={honeypot} onChange={e => setHoneypot(e.target.value)} /></label>
      {(!builder || step === 3) && <div className="consent-wrap">
        <label className="consent">
          <input data-field="consent" required aria-required="true" type="checkbox" checked={consent} aria-invalid={!!errors.consent} aria-describedby={describe('consent')} onChange={e => { setConsent(e.target.checked); clearError('consent'); }} />
          <span>{labels.consent} <Link href={href('/legal/privacy')}>{labels.privacyPolicy}</Link>. {required}</span>
        </label>
        {fieldError('consent')}
      </div>}
      {error && <div className="form-error-box">
        <p ref={errorRef} id={formId + '-error'} tabIndex={-1} className="form-error" role="alert">{error}</p>
        {['email_unavailable', 'delivery_failed', 'rate_limit', 'connection', 'save_failed'].includes(errorCode) && <p className="form-fallback">{labels.fallbackContact} {contactLinks().filter(link => ['whatsapp', 'email', 'phone'].includes(link.id)).map(link => <a key={link.id} className="text-link" href={link.href} {...(link.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{pick(link.label[0], link.label[1])}</a>)}</p>}
      </div>}
      <div className="form-actions">
        {builder && step > 0 && <button type="button" className="btn secondary" onClick={() => { setStep(s => s - 1); setError(''); setErrors({}); }}>
          {t('inquiry.form.back')}
        </button>}
        <button className="btn" disabled={status === 'sending'} type="submit">
          {status === 'sending' ? t('inquiry.form.sending') : builder && step < 3 ? t('inquiry.form.nextStep') : status === 'error' ? t('inquiry.form.retry') : t('inquiry.form.send')}
          {status === 'error' && !(builder && step < 3) ? <RotateCcw size={17} /> : <Forward size={17} />}
        </button>
      </div>
      <p className="form-footnote">{labels.footnote}</p>
    </fieldset>
  </form>;
}
