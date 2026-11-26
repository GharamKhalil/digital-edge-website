// features/demos/widgets/BookingDemo.tsx — واجهة مستقلة؛ المحتوى داخل هذا الملف والتنسيق بجانبه.
'use client';
import { CalendarDays, Check, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { useSite } from '../../../components/site';
export function BookingDemo() {
  const { t } = useSite(); const now = new Date(); const today = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0'); const [step, setStep] = useState(0); const [service, setService] = useState(''); const [day, setDay] = useState(''); const [slot, setSlot] = useState(''); return <div className="booking-shell">
    <div className="phone-demo">
      <div className="phone-notch" />
      <div className="phone-bar">
        <span>9:41</span>
        <span>▰ ▰</span>
      </div>
      <small>EDGE / SERVICE APP</small>
      <h3>
        {step === 0 ? t('مرحبًا بك 👋', 'Hello there 👋') : step === 1 ? t('اختر موعدك', 'Choose your time') : t('اكتمل الحجز التجريبي', 'Demo booking completed')}
      </h3>
      {step === 0 ? <>
        <p>
          {t('ما الخدمة التي تحتاجها؟', 'What can we help you with?')}
        </p>
        {['استشارة مشروع|Project consultation', 'مراجعة تصميم|Design review', 'جلسة تخطيط|Planning session'].map(s => <button key={s} aria-pressed={service === s} className={'booking-choice ' + (service === s ? 'selected' : '')} onClick={() => setService(s)}>
          <CalendarDays size={21} />
          {t(...s.split('|') as [
            string,
            string
          ])}
          {service === s && <Check size={17} />}
        </button>)}
        <button className="btn" disabled={!service} onClick={() => setStep(1)}>
          {t('اختر الموعد', 'Choose a time')}
        </button>
      </> : step === 1 ? <>
        <p>
          {t('موعد تجريبي دون إرسال حجز فعلي.', 'Demo appointment. No real booking is sent.')}
        </p>
        <input aria-label={t('تاريخ الموعد', 'Appointment date')} type="date" min={today} value={day} onChange={e => setDay(e.target.value)} />
        <div className="slots">
          {['10:00', '12:00', '16:00'].map(s => <button key={s} aria-pressed={slot === s} className={slot === s ? 'selected' : ''} onClick={() => setSlot(s)}>
            {s}
          </button>)}
        </div>
        <button className="btn" disabled={!day || day < today || !slot} onClick={() => setStep(2)}>
          {t('تأكيد تجريبي', 'Confirm demo')}
        </button>
        <button className="text-button" onClick={() => setStep(0)}>
          {t('رجوع', 'Back')}
        </button>
      </> : <div className="booking-done">
        <CheckCircle2 size={54} />
        <p>
          {t(...service.split('|') as [
            string,
            string
          ])}
        </p>
        <strong dir="ltr">{day} / {slot}</strong>
        <small>
          {t('نموذج ويب تفاعلي، وليس تطبيقًا أصليًا.', 'Interactive web prototype, not a native app.')}
        </small>
        <button className="btn" onClick={() => { setStep(0); setDay(''); setSlot(''); }}>
          {t('حجز جديد', 'Start again')}
        </button>
      </div>}
    </div>
  </div>;
}
