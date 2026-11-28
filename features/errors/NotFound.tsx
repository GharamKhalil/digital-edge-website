'use client';
// صفحة 404 داخل قشرة الموقع (المرحلة 08): رسالة مفهومة باللغتين وروابط رجوع، دون تفاصيل تقنية.
import {Button, useSite} from '../../shared/site/Site';

export default function NotFound() {
  const {t} = useSite();
  return <section className="not-found container section" aria-labelledby="not-found-title">
    <span aria-hidden="true">404</span>
    <h1 id="not-found-title">{t('هذه الصفحة غير موجودة.', 'Page not found.')}</h1>
    <p>{t('ربما تغيّر الرابط أو كُتب بشكل غير صحيح. يمكنك العودة للرئيسية أو استكشاف خدماتنا.', 'The link may have changed or been mistyped. Head back home or explore our services.')}</p>
    <div className="not-found-actions">
      <Button to="/">{t('العودة للرئيسية', 'Back to home')}</Button>
      <Button to="/services" secondary>{t('خدماتنا', 'Our services')}</Button>
      <Button to="/contact" secondary>{t('تواصل معنا', 'Contact us')}</Button>
    </div>
  </section>;
}
