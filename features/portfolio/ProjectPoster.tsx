'use client';
// A programmed visual preview built from each project's identity (not a screenshot):
// a browser frame for sites/stores, a phone for apps, a dashboard for systems, a chat for AI.
import type { PortfolioProject } from '../../content/portfolio/types';
import type { CSSProperties } from 'react';
import {ProjectFrame} from './ProjectFrame';

export function ProjectPoster({ project: p, lang, large = false }: { project: PortfolioProject; lang: 'ar' | 'en'; large?: boolean }) {
  const [c0, c1, c2 = c1, c3 = c2] = p.identity.colors;
  const style = { '--p0': c0, '--p1': c1, '--p2': c2, '--p3': c3 } as CSSProperties;
  const img = p.images?.[0];
  const isPhone = p.type === 'mobile-app';
  const ui = <>
    <div className="pp-nav"><b>{p.identity.mark}</b><span>{p.name[lang]}</span><i /><i /><i /></div>
    {p.type === 'admin-system' ? <div className="pp-dash">
      <div className="pp-side">{[0, 1, 2, 3, 4].map(i => <i key={i} />)}</div>
      <div className="pp-main"><div className="pp-kpis">{[62, 38, 81].map((v, i) => <span key={i}><em style={{ width: v + '%' }} /></span>)}</div>
        <div className="pp-chart">{[30, 55, 42, 70, 64, 88, 76].map((v, i) => <i key={i} style={{ height: v + '%' }} />)}</div>
        <div className="pp-rows">{[0, 1, 2].map(i => <i key={i} />)}</div></div>
    </div> : p.type === 'ai-system' ? <div className="pp-chat">
      <span className="in">{lang === 'ar' ? 'كيف أساعدك اليوم؟' : 'How can I help today?'}</span><span className="out" /><span className="in short" /><div className="pp-nodes">{[0, 1, 2].map(i => <i key={i} />)}</div>
    </div> : <div className="pp-hero">
      {img ? <img src={img} alt="" loading="lazy" /> : <div className="pp-art"><i /><i /><i /></div>}
      <div className="pp-copy"><strong>{p.summary[lang].split(/[،,.]/)[0]}</strong><span /></div>
    </div>}
  </>;
  return <div className={'project-poster ' + (large ? 'large ' : '') + 'type-' + p.type} style={style} aria-hidden="true">
    <div className="pp-glow" />
    {isPhone ? <div className="pp-phone"><div className="pp-notch" />{ui}<div className="pp-tabbar">{[0, 1, 2, 3].map(i => <i key={i} />)}</div></div>
      : <ProjectFrame name={p.name[lang]} className="pp-browser">{ui}</ProjectFrame>}
    <span className="pp-number">{String(p.number).padStart(2, '0')}</span>
  </div>;
}
