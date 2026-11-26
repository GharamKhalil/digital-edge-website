// features/demos/widgets/SupportDemo.tsx — واجهة مستقلة؛ المحتوى داخل هذا الملف والتنسيق بجانبه.
'use client';
import { CheckCircle2, Headphones } from 'lucide-react';
import { useState } from 'react';
import { useSite } from '../../../components/site';
export function SupportDemo() {
  const { t } = useSite(); const [priority, setPriority] = useState('normal'); const [message, setMessage] = useState(''); const [sent, setSent] = useState(false); return <div className="demo-panel">
    <div className="demo-panel-top">
      <span>SUPPORT / DEMO</span>
      <Headphones size={18} />
    </div>
    {sent ? <div className="demo-success">
      <CheckCircle2 size={42} />
      <h3>
        {t('طلب دعم تجريبي', 'Demo support request')}
      </h3>
      <p>
        {t('استقبال ← مراجعة ← معالجة ← تأكيد الحل', 'Intake → review → resolution → confirmation')}
      </p>
      <p>
        {t('هذه تجربة محلية؛ لم يُرسل طلب دعم فعلي.', 'Local demo only. No actual support ticket was sent.')}
      </p>
      <button className="btn" onClick={() => setSent(false)}>
        {t('رجوع', 'Back')}
      </button>
    </div> : <form className="form-stack" onSubmit={e => {
      e.preventDefault(); if (message.trim())
        setSent(true);
    }}>
      <label>
        {t('وصف المشكلة', 'Describe the issue')}
        <textarea required maxLength={600} value={message} onChange={e => setMessage(e.target.value)} />
      </label>
      <label>
        {t('الأولوية', 'Priority')}
        <select value={priority} onChange={e => setPriority(e.target.value)}>
          <option value="normal">
            {t('عادية', 'Normal')}
          </option>
          <option value="high">
            {t('مرتفعة', 'High')}
          </option>
        </select>
      </label>
      <button className="btn" disabled={!message.trim()}>
        {t('جرّب تقديم طلب', 'Try submitting a request')}
      </button>
    </form>}
  </div>;
}
