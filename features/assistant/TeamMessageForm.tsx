'use client';
// إرسال فعلي إلى آلية الاستفسارات الحالية، دون إنشاء مسار حفظ آخر.
import Link from 'next/link';
import {useEffect,useId,useRef,useState} from 'react';
import {CheckCircle2} from 'lucide-react';
import {useSite} from '../../shared/site/Site';
import {services} from '../../content/services';
import {contactLinks} from '../../config/contact';
import {inquirySchema,inquiryReceiptSchema,inquiryErrors} from '../../lib/inquiry-validation';
export default function TeamMessageForm(){
  const {t,href}=useSite();
  const id=useId();const errorRef=useRef<HTMLParagraphElement>(null);const successRef=useRef<HTMLDivElement>(null);const lock=useRef(false);
  const [fields,setFields]=useState({name:'',email:'',phone:'',service:'',details:'',consent:false,website:''});
  const [sending,setSending]=useState(false);const [error,setError]=useState('');const [receipt,setReceipt]=useState('');
  function update(key:keyof typeof fields,value:string|boolean){setFields(previous=>({...previous,[key]:value}))}
  useEffect(()=>{if(error)errorRef.current?.focus()},[error]);
  useEffect(()=>{if(receipt)successRef.current?.focus()},[receipt]);
  async function send(event:React.FormEvent){
    event.preventDefault();if(lock.current)return;setError('');
    const parsed=inquirySchema.safeParse(fields);
    if(!parsed.success){
      const key=parsed.error.issues[0]?.path[0];
      setError(key==='name'?t('الاسم مطلوب، من حرفين على الأقل.','Enter a name of at least two characters.'):key==='email'?t('أدخل بريدًا إلكترونيًا صحيحًا.','Enter a valid email address.'):key==='service'?t('اختر الخدمة المطلوبة.','Choose a service.'):key==='details'?t('اكتب رسالة من 10 أحرف على الأقل.','Write a message of at least 10 characters.'):t(...inquiryErrors.invalid));return;
    }
    lock.current=true;setSending(true);
    try{
      const data=new FormData();data.set('data',JSON.stringify(parsed.data));
      const response=await fetch('/api/inquiries',{method:'POST',body:data});
      const body:unknown=await response.json();const saved=inquiryReceiptSchema.safeParse(body);
      if(!response.ok||!saved.success){
        const code=body&&typeof body==='object'&&'code' in body?String(body.code):'save_failed';
        const key=Object.hasOwn(inquiryErrors,code)?code as keyof typeof inquiryErrors:'save_failed';
        setError(t(...inquiryErrors[key]));return;
      }
      setReceipt(saved.data.id);
    }catch{setError(t('تعذر الاتصال. لم نؤكد حفظ الرسالة؛ بياناتك باقية لإعادة المحاولة.','Connection failed. Saving was not confirmed; your entries are still here for retry.'))}
    finally{lock.current=false;setSending(false)}
  }
  if(receipt)return <div className="team-message-success" ref={successRef} tabIndex={-1} role="status"><CheckCircle2 size={36}/><h3>{t('تم حفظ رسالتك','Your message was saved')}</h3><p>{t('يمكن لإدارة الموقع مراجعتها والتواصل معك عبر البيانات المسجلة.','Site administration can review it and contact you using the details provided.')}</p><code>{receipt}</code></div>;
  return <form className="team-message-form" onSubmit={send} noValidate aria-busy={sending} aria-describedby={error?id+'-error':undefined}>
    <p>{t('أرسل رسالتك للفريق. لا نحدد وقت رد غير معتمد.','Send your message to the team. No response time is promised here.')}</p>
    <fieldset disabled={sending}>
      <label htmlFor={id+'-name'}>{t('الاسم','Name')}<input id={id+'-name'} value={fields.name} autoComplete="name" minLength={2} maxLength={120} required onChange={event=>update('name',event.target.value)}/></label>
      <label htmlFor={id+'-email'}>{t('البريد الإلكتروني','Email')}<input id={id+'-email'} type="email" dir="ltr" value={fields.email} autoComplete="email" maxLength={200} required onChange={event=>update('email',event.target.value)}/></label>
      <label htmlFor={id+'-phone'}>{t('رقم الجوال — اختياري','Phone — optional')}<input id={id+'-phone'} type="tel" dir="ltr" value={fields.phone} autoComplete="tel" maxLength={40} onChange={event=>update('phone',event.target.value)}/></label>
      <label htmlFor={id+'-service'}>{t('الخدمة المطلوبة','Service')}<select id={id+'-service'} value={fields.service} required onChange={event=>update('service',event.target.value)}><option value="">{t('اختر الخدمة','Choose a service')}</option>{services.map(service=><option key={service.slug} value={service.slug}>{t(service.ar,service.en)}</option>)}<option value="help">{t('أحتاج المساعدة في الاختيار','Help me choose')}</option></select></label>
      <label htmlFor={id+'-message'}>{t('الرسالة','Message')}<textarea id={id+'-message'} value={fields.details} rows={4} minLength={10} maxLength={3000} required onChange={event=>update('details',event.target.value)}/></label>
      <label className="honeypot" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={fields.website} onChange={event=>update('website',event.target.value)}/></label>
      <label className="consent"><input type="checkbox" checked={fields.consent} required onChange={event=>update('consent',event.target.checked)}/><span>{t('أوافق على معالجة بياناتي للرد وفق','I agree to processing my details to reply under the')} <Link href={href('/legal/privacy')}>{t('سياسة الخصوصية','privacy policy')}</Link>.</span></label>
      {error&&<div><p id={id+'-error'} ref={errorRef} tabIndex={-1} className="form-error" role="alert">{error}</p>{contactLinks().filter(link=>['email','phone'].includes(link.id)).map(link=><a key={link.id} className="text-link" href={link.href}>{link.value}</a>)}</div>}
      <button className="btn" type="submit" disabled={sending}>{sending?t('جارٍ الحفظ…','Saving…'):error?t('إعادة محاولة الإرسال','Retry sending'):t('إرسال الرسالة','Send message')}</button>
    </fieldset>
  </form>;
}
