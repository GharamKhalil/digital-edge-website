'use client';
// مجموعة مسارات (gallery): حالة التحميل تخص قائمة الأعمال وحدها. صفحات التفاصيل خارجها لتعيد notFound() حالة 404 حقيقية
// (حدود التحميل تبدأ البث فتصبح الحالة 200؛ سلوك Next.js نفسه منذ Vinext 1.4).
import {Suspense} from 'react';
import {Site,useSite} from '../../../shared/site/Site';
function LoadingState(){
  const {t}=useSite();
  return <section className="container section" role="status"><p>{t('جارٍ تحميل الأعمال…','Loading projects…')}</p></section>;
}
export default function Loading(){
  return <Suspense><Site><LoadingState/></Site></Suspense>;
}
