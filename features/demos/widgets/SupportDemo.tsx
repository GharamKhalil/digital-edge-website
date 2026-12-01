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
        {t('demos.supportDemo.demoSupportRequest')}
      </h3>
      <p>
        {t('demos.supportDemo.intakeReviewResolutionConfirmation')}
      </p>
      <p>
        {t('demos.supportDemo.localDemoOnlyActual')}
      </p>
      <button className="btn" onClick={() => setSent(false)}>
        {t('common.back')}
      </button>
    </div> : <form className="form-stack" onSubmit={e => {
      e.preventDefault(); if (message.trim())
        setSent(true);
    }}>
      <label>
        {t('demos.supportDemo.describeIssue')}
        <textarea required maxLength={600} value={message} onChange={e => setMessage(e.target.value)} />
      </label>
      <label>
        {t('demos.supportDemo.priority')}
        <select value={priority} onChange={e => setPriority(e.target.value)}>
          <option value="normal">
            {t('demos.supportDemo.normal')}
          </option>
          <option value="high">
            {t('demos.supportDemo.high')}
          </option>
        </select>
      </label>
      <button className="btn" disabled={!message.trim()}>
        {t('demos.supportDemo.trySubmittingRequest')}
      </button>
    </form>}
  </div>;
}
