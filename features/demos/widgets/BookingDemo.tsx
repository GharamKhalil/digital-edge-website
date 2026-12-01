// features/demos/widgets/BookingDemo.tsx — واجهة مستقلة؛ المحتوى داخل هذا الملف والتنسيق بجانبه.
'use client';
import { CalendarDays, Check, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { useSite } from '../../../components/site';
export function BookingDemo() {
  const { t, pick } = useSite(); const now = new Date(); const today = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0'); const [step, setStep] = useState(0); const [service, setService] = useState(''); const [day, setDay] = useState(''); const [slot, setSlot] = useState(''); return <div className="booking-shell">
    <div className="phone-demo">
      <div className="phone-notch" />
      <div className="phone-bar">
        <span>9:41</span>
        <span>▰ ▰</span>
      </div>
      <small>EDGE / SERVICE APP</small>
      <h3>
        {step === 0 ? t('demos.bookingDemo.hello') : step === 1 ? t('demos.bookingDemo.chooseTime') : t('demos.bookingDemo.demoBookingCompleted')}
      </h3>
      {step === 0 ? <>
        <p>
          {t('demos.bookingDemo.whatHelp')}
        </p>
        {['استشارة مشروع|Project consultation', 'مراجعة تصميم|Design review', 'جلسة تخطيط|Planning session'].map(s => <button key={s} aria-pressed={service === s} className={'booking-choice ' + (service === s ? 'selected' : '')} onClick={() => setService(s)}>
          <CalendarDays size={21} />
          {pick(...s.split('|') as [
            string,
            string
          ])}
          {service === s && <Check size={17} />}
        </button>)}
        <button className="btn" disabled={!service} onClick={() => setStep(1)}>
          {t('demos.bookingDemo.chooseTime2')}
        </button>
      </> : step === 1 ? <>
        <p>
          {t('demos.bookingDemo.demoAppointmentRealBooking')}
        </p>
        <input aria-label={t('demos.bookingDemo.appointmentDate')} type="date" min={today} value={day} onChange={e => setDay(e.target.value)} />
        <div className="slots">
          {['10:00', '12:00', '16:00'].map(s => <button key={s} aria-pressed={slot === s} className={slot === s ? 'selected' : ''} onClick={() => setSlot(s)}>
            {s}
          </button>)}
        </div>
        <button className="btn" disabled={!day || day < today || !slot} onClick={() => setStep(2)}>
          {t('demos.bookingDemo.confirmDemo')}
        </button>
        <button className="text-button" onClick={() => setStep(0)}>
          {t('common.back')}
        </button>
      </> : <div className="booking-done">
        <CheckCircle2 size={54} />
        <p>
          {pick(...service.split('|') as [
            string,
            string
          ])}
        </p>
        <strong dir="ltr">{day} / {slot}</strong>
        <small>
          {t('demos.bookingDemo.interactiveWebPrototypeNative')}
        </small>
        <button className="btn" onClick={() => { setStep(0); setDay(''); setSlot(''); }}>
          {t('demos.bookingDemo.startAgain')}
        </button>
      </div>}
    </div>
  </div>;
}
