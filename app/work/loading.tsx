'use client';
import {Suspense} from 'react';
import {Site,useSite} from '../../shared/site/Site';
function LoadingState(){
  const {t}=useSite();
  return <section className="container section" role="status"><p>{t('جارٍ تحميل الأعمال…','Loading projects…')}</p></section>;
}
export default function Loading(){
  return <Suspense><Site><LoadingState/></Site></Suspense>;
}
