'use client';
// صفحة 404 داخل قشرة الموقع (المرحلة 08): رسالة مفهومة باللغتين وروابط رجوع، دون تفاصيل تقنية.
import {Button, useSite} from '../../shared/site/Site';

export default function NotFound() {
  const {t} = useSite();
  return <section className="not-found container section" aria-labelledby="not-found-title">
    <span aria-hidden="true">404</span>
    <h1 id="not-found-title">{t('errors.notFound.pageFound')}</h1>
    <p>{t('errors.notFound.linkMayHaveChanged')}</p>
    <div className="not-found-actions">
      <Button to="/">{t('errors.notFound.backHome')}</Button>
      <Button to="/services" secondary>{t('common.services')}</Button>
      <Button to="/contact" secondary>{t('common.contactUs')}</Button>
    </div>
  </section>;
}
