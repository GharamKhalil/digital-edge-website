// features/contact/InquiryForm.tsx — واجهة مستقلة؛ المحتوى داخل هذا الملف والتنسيق بجانبه.
'use client';
import { ArrowLeft, Check, CheckCircle2, Upload } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useId, useRef, useState } from 'react';
import { Button, Eyebrow, useSite } from '../../components/site';
import { services } from '../../content/services';
import { normalizeServiceId } from '../../content/catalog/services';
import { contactSchema, detailsSchema, inquiryErrors, inquiryReceiptSchema, inquirySchema, MAX_ATTACHMENT_BYTES } from '../../lib/inquiry-validation';
export function InquiryForm({ builder }: {
  builder: boolean;
}) {
  const { t, href } = useSite();
  const errorId = useId();
  const errorRef = useRef<HTMLParagraphElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const sending = useRef(false);
  const params = useSearchParams();
  const [step, setStep] = useState(0);
  // الروابط القديمة (مثل ?service=accounting) تُطبَّع إلى الخدمة الحالية.
  const requestedService=normalizeServiceId(params.get('service'));
  const [service, setService] = useState<string>(requestedService ?? '');
  // يرافق اقتراح أداة الرئيسية العميل إلى النموذج، بما في ذلك التنقل داخل التطبيق.
  const [previousRequestedService,setPreviousRequestedService]=useState(requestedService);
  if(previousRequestedService!==requestedService){
    setPreviousRequestedService(requestedService);
    if(requestedService)setService(requestedService);
  }
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [org, setOrg] = useState('');
  const [details, setDetails] = useState('');
  const [users, setUsers] = useState('');
  const [features, setFeatures] = useState<string[]>([]);
  const [budget, setBudget] = useState('');
  const [timing, setTiming] = useState('');
  const [existing, setExisting] = useState('new');
  const [consent, setConsent] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [honeypot, setHoneypot] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [error, setError] = useState('');
  const [ref, setRef] = useState('');
  const headings = [t('ما الذي تريد تطويره؟', 'What would you like to build?'), t('لنرتّب المتطلبات', 'Shape the requirements'), t('كيف نتواصل معك؟', 'How can we reach you?'), t('راجع تصور مشروعك', 'Review your project brief')];
  const toggle = (s: string) => setFeatures(f => f.includes(s) ? f.filter(x => x !== s) : [...f, s]);
  const featureList = service === 'automation-ai' ? ['ربط أدوات|Tool integration', 'معالجة مستندات|Document processing', 'مساعد داخلي|Internal assistant', 'موافقات|Approvals'] : ['لوحة إدارة|Admin dashboard', 'حسابات مستخدمين|User accounts', 'دفع إلكتروني|Online payments', 'إشعارات|Notifications', 'تقارير|Reports', 'لغات متعددة|Multiple languages'];
  const serviceName = services.find(s => s.slug === service);
  useEffect(() => {
    if (error)
      errorRef.current?.focus();
  }, [error]);
  useEffect(() => {
    if (builder && step > 0)
      headingRef.current?.focus();
  }, [step, builder]);
  useEffect(() => {
    if (state === 'success')
      successRef.current?.focus();
  }, [state]);
  function next() {
    setError('');
    if (step === 0 && !service) {
      setError(t('اختر الخدمة أو خيار المساعدة.', 'Choose a service or the help option.'));
      return;
    }
    if (step === 1 && !detailsSchema.safeParse({ details }).success) {
      setError(t('اكتب وصفًا من ١٠ أحرف على الأقل وبحد أقصى ٨٠٠٠ حرف.', 'Enter a description between 10 and 8,000 characters.'));
      return;
    }
    if (step === 2 && !contactSchema.safeParse({ name, email }).success) {
      setError(t('أدخل اسمًا من حرفين على الأقل وبريدًا إلكترونيًا صحيحًا.', 'Enter a name of at least two characters and a valid email.'));
      return;
    }
    setStep(s => s + 1);
  }
  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (sending.current)
      return;
    if (builder && step < 3) {
      next();
      return;
    }
    setError('');
    const extras = builder ? '\nالمستخدمون: ' + users + '\nالوظائف: ' + features.join('، ') + '\nالميزانية: ' + budget + '\nالموعد: ' + timing + '\nحالة المشروع: ' + existing : '';
    const reference = params.get('reference') || params.get('solution') || '';
    const parsed = inquirySchema.safeParse({ name, email, phone, company: org, service, details: details + extras + (reference ? '\nالمرجع: ' + reference : ''), consent, website: honeypot });
    if (!parsed.success) {
      const field = parsed.error.issues[0]?.path[0];
      if (builder) {
        if (field === 'service')
          setStep(0);
        else if (field === 'details')
          setStep(1);
        else if (field === 'name' || field === 'email')
          setStep(2);
      }
      setError(field === 'consent' ? t('الموافقة على سياسة الخصوصية مطلوبة.', 'Please agree to the privacy policy.') : t(...inquiryErrors.invalid));
      return;
    }
    sending.current = true;
    setState('sending');
    try {
      const fd = new FormData();
      fd.append('data', JSON.stringify(parsed.data));
      if (file)
        fd.append('attachment', file);
      const res = await fetch('/api/inquiries', { method: 'POST', body: fd });
      const body: unknown = await res.json();
      const receipt = inquiryReceiptSchema.safeParse(body);
      if (!res.ok || !receipt.success) {
        const code = body && typeof body === 'object' && 'code' in body ? String(body.code) : 'save_failed';
        const key = Object.hasOwn(inquiryErrors, code) ? code as keyof typeof inquiryErrors : 'save_failed';
        setError(t(...inquiryErrors[key]));
        setState('error');
        return;
      }
      setRef(receipt.data.id);
      setState('success');
    }
    catch {
      setState('error');
      setError(t('تعذر الاتصال أو حفظ الطلب. بقيت بياناتك في النموذج؛ حاول مجددًا.', 'Could not connect or save your inquiry. Your entries are still here; please try again.'));
    }
    finally {
      sending.current = false;
    }
  }
  const contactFields = <>
    <div className={builder ? "form-grid" : "form-stack"}>
      <label>
        {t('الاسم', 'Name')}
        <input autoComplete="name" minLength={2} required maxLength={120} value={name} onChange={e => setName(e.target.value)} />
      </label>
      {builder && <label>
        {t('المنشأة — اختياري', 'Organization — optional')}
        <input autoComplete="organization" maxLength={150} value={org} onChange={e => setOrg(e.target.value)} />
      </label>}
    </div>
    <label>
      {t('البريد الإلكتروني', 'Email')}
      <input type="email" dir="ltr" autoComplete="email" required maxLength={200} value={email} onChange={e => setEmail(e.target.value)} />
    </label>
    {builder && <label>
      {t('رقم الجوال — اختياري', 'Phone — optional')}
      <input type="tel" dir="ltr" autoComplete="tel" maxLength={40} value={phone} onChange={e => setPhone(e.target.value)} />
    </label>}
  </>;
  const attach = <label className="upload-field">
    <Upload size={20} />
    <span>
      {file ? file.name : t('أرفق ملخصًا أو مرجعًا — اختياري', 'Attach a brief or reference — optional')}
      <small>PDF / PNG / JPG · 2 MB</small>
    </span>
    <input type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={e => {
      const f = e.target.files?.[0];
      if (f && f.size > MAX_ATTACHMENT_BYTES) {
        setError(t('الحد الأقصى ٢ ميجابايت.', 'Maximum size is 2 MB.'));
        e.target.value = '';
        setFile(null);
        return;
      }
      if (f && !/\.(pdf|png|jpe?g)$/i.test(f.name)) {
        setError(t(...inquiryErrors.file_type));
        e.target.value = '';
        setFile(null);
        return;
      }
      setError('');
      setFile(f || null);
    }} />
  </label>;
  if (state === 'success')
    return <div ref={successRef} tabIndex={-1} className="inquiry-form success-form" role="status">
      <CheckCircle2 size={58} />
      <Eyebrow>
        {t('تم حفظ الطلب', 'REQUEST SAVED')}
      </Eyebrow>
      <h2>
        {t('وصلتنا فكرتك.', 'We received your idea.')}
      </h2>
      <p>
        {t('يمكن لإدارة الموقع الآن مراجعة تفاصيل طلبك والتواصل معك عبر البيانات المسجّلة.', 'Site administration can now review your inquiry and contact you using the details provided.')}
      </p>
      <small>
        {t('الرقم المرجعي', 'Reference')}
      </small>
      <code>
        {ref}
      </code>
      <Button to="/work">
        {t('استكشف الأعمال', 'Explore our work')}
      </Button>
    </div>;
  return <form className="inquiry-form" onSubmit={send} noValidate aria-busy={state === 'sending'} aria-describedby={error ? errorId : undefined}>
    <fieldset className="inquiry-fields" disabled={state === 'sending'}>
      {!builder && contactFields}
      {builder && <>
        <div className="builder-progress">
          {headings.map((h, i) => <button type="button" disabled={i > step} aria-current={i === step ? 'step' : undefined} onClick={() => { setStep(i); setError(''); }} className={i === step ? 'active' : i < step ? 'done' : ''} key={i} aria-label={h}>
            {i < step ? <Check size={14} /> : i + 1}
          </button>)}
        </div>
        <small>{t('خطوة', 'Step')} {step + 1} / 4</small>
        <h2 ref={headingRef} tabIndex={-1}>
          {headings[step]}
        </h2>
      </>}
      {(!builder || step === 0) && <>
        <label>
          {t('الخدمة المطلوبة', 'Service')}
          <select required value={service} onChange={e => setService(e.target.value)}>
            <option value="">
              {t('اختر الخدمة', 'Choose a service')}
            </option>
            {services.map(s => <option key={s.slug} value={s.slug}>
              {t(s.ar, s.en)}
            </option>)}
            <option value="help">
              {t('أحتاج المساعدة في الاختيار', 'Help me choose')}
            </option>
          </select>
        </label>
        {builder && <>
          <label>
            {t('من سيستخدم المشروع؟', 'Who will use it?')}
            <select value={users} onChange={e => setUsers(e.target.value)}>
              <option value="">
                {t('اختر الجمهور', 'Choose an audience')}
              </option>
              <option>
                {t('العملاء', 'Customers')}
              </option>
              <option>
                {t('الموظفون', 'Employees')}
              </option>
              <option>
                {t('الشركات', 'Businesses')}
              </option>
              <option>
                {t('عدة فئات', 'Multiple audiences')}
              </option>
            </select>
          </label>
          <fieldset>
            <legend>
              {t('حالة المشروع', 'Project stage')}
            </legend>
            <div className="pills">
              <button type="button" aria-pressed={existing === 'new'} className={existing === 'new' ? 'active' : ''} onClick={() => setExisting('new')}>
                {t('مشروع جديد', 'New project')}
              </button>
              <button type="button" aria-pressed={existing === 'existing'} className={existing === 'existing' ? 'active' : ''} onClick={() => setExisting('existing')}>
                {t('تطوير مشروع قائم', 'Improve an existing project')}
              </button>
            </div>
          </fieldset>
        </>}
      </>}
      {(!builder || step === 1) && <>
        {builder && <fieldset>
          <legend>
            {t('وظائف مبدئية — اختياري', 'Initial features — optional')}
          </legend>
          <div className="feature-choices">
            {featureList.map(f => <label key={f}>
              <input type="checkbox" checked={features.includes(f)} onChange={() => toggle(f)} />
              {t(...f.split('|') as [
                string,
                string
              ])}
            </label>)}
          </div>
        </fieldset>}
        <label>
          {t('تفاصيل المشروع', 'Project details')}
          <textarea required minLength={10} maxLength={7500} rows={5} value={details} onChange={e => setDetails(e.target.value)} placeholder={t('ما الذي تريد تحقيقه؟ وما أهم ما تحتاجه؟', 'What would you like to achieve? What matters most?')} />
        </label>
        {builder && <div className="form-grid">
          <label>
            {t('الميزانية — اختياري', 'Budget — optional')}
            <input value={budget} maxLength={100} onChange={e => setBudget(e.target.value)} placeholder={t('يمكنك كتابة: أحتاج تقديرًا', 'You can write: I need an estimate')} />
          </label>
          <label>
            {t('الموعد — اختياري', 'Timeline — optional')}
            <input value={timing} maxLength={100} onChange={e => setTiming(e.target.value)} />
          </label>
        </div>}
        {builder && attach}
      </>}
      {builder && step === 2 && contactFields}
      {builder && step === 3 && <div className="brief-summary">
        <dl>
          <dt>
            {t('الخدمة', 'Service')}
          </dt>
          <dd>
            {serviceName ? t(serviceName.ar, serviceName.en) : t('المساعدة في الاختيار', 'Help me choose')}
          </dd>
          <dt>
            {t('الوصف', 'Description')}
          </dt>
          <dd>
            {details}
          </dd>
          <dt>
            {t('الوظائف', 'Features')}
          </dt>
          <dd>
            {features.length ? features.map(f => t(...f.split('|') as [
              string,
              string
            ])).join('، ') : '—'}
          </dd>
          <dt>
            {t('التواصل', 'Contact')}
          </dt>
          <dd>
            {name}
            <br />
            <b dir="ltr">
              {email}
            </b>
          </dd>
        </dl>
        <p>
          {t('هذا ملخص احتياج أولي، ولا يمثل عرض سعر أو التزامًا بالتنفيذ.', 'This is an initial brief, not a quotation or commitment to deliver.')}
        </p>
      </div>}
      <details className="optional-contact" hidden={builder}>
        <summary>
          {t('بيانات إضافية — اختياري', 'Additional details — optional')}
        </summary>
        <div className="optional-contact-fields">
          <label>
            {t('المنشأة', 'Organization')}
            <input autoComplete="organization" maxLength={150} value={org} onChange={e => setOrg(e.target.value)} />
          </label>
          <label>
            {t('رقم الجوال', 'Phone')}
            <input type="tel" dir="ltr" autoComplete="tel" maxLength={40} value={phone} onChange={e => setPhone(e.target.value)} />
          </label>
          {attach}
        </div>
      </details>
      <label className="honeypot" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={honeypot} onChange={e => setHoneypot(e.target.value)} /></label>
      {(!builder || step === 3) && <label className="consent">
        <input required type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} />
        <span>{t('أوافق على معالجة بياناتي للرد على طلبي وفق', 'I agree to processing my information to respond to this inquiry under the')} <Link href={href('/legal/privacy')}>
          {t('سياسة الخصوصية', 'privacy policy')}
        </Link>.</span>
      </label>}
      {error && <p ref={errorRef} id={errorId} tabIndex={-1} className="form-error" role="alert">
        {error}
      </p>}
      <div className="form-actions">
        {builder && step > 0 && <button type="button" className="btn secondary" onClick={() => { setStep(s => s - 1); setError(''); }}>
          {t('رجوع', 'Back')}
        </button>}
        <button className="btn" disabled={state === 'sending'} type="submit">
          {state === 'sending' ? t('جارٍ الحفظ…', 'Saving…') : builder && step < 3 ? t('الخطوة التالية', 'Next step') : t('أرسل طلبك', 'Send inquiry')}
          <ArrowLeft size={17} />
        </button>
      </div>
      <p className="form-footnote">
        {t('لن نرسل بياناتك إلى جهة خارجية للإعلان.', 'Your information is not sent to third parties for advertising.')}
      </p>
    </fieldset>
  </form>;
}
