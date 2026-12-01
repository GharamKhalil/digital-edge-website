'use client';
// Code-split registry of interactive React demos. Each demo is its own chunk, fetched only when
// /demos/<slug> is opened (never from the home page). Static demos are served from /static-demos.
import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';
import type { DemoProps } from './demoKit';
import { useSite } from '../../shared/site/LanguageProvider';

function Loading() {
  const { t } = useSite();
  return <div className="demo-app-loading" role="status"><span className="spinner" />{t('portfolio.pages.loadingDemo')}</div>;
}

export const reactDemos: Record<string, ComponentType<DemoProps>> = {
  'abaad-real-estate': dynamic(() => import('../../demos/abaad/AbaadApp'), { ssr: false, loading: Loading }),
  'smile-clinic': dynamic(() => import('../../demos/smile/SmileApp'), { ssr: false, loading: Loading }),
};
