// features/demos/widgets/ContentDemo.tsx — واجهة مستقلة؛ المحتوى داخل هذا الملف والتنسيق بجانبه.
'use client';
import {useState} from 'react';

import {useSite} from '../../../components/site';

export function ContentDemo(){const {t, pick}=useSite();const [day,setDay]=useState(0);const labels=[['الأحد','Sunday','تعريف بالخدمة','Service introduction'],['الاثنين','Monday','من كواليس التصميم','Behind the design'],['الثلاثاء','Tuesday','نصيحة عملية','Practical tip'],['الأربعاء','Wednesday','تجربة منتج','Product walkthrough'],['الخميس','Thursday','أسئلة الجمهور','Audience questions']];return <div className="demo-panel"><div className="demo-panel-top"><span>CONTENT / WEEKLY PLAN</span><span>{t('demos.contentDemo.illustrativeExample')}</span></div><div className="content-days">{labels.map((d,i)=><button key={i} className={day===i?'active':''} onClick={()=>setDay(i)}>{pick(d[0],d[1])}</button>)}</div><div className="content-preview"><div className="mock-social"><small>DIGITAL EDGE</small><h3>{pick(labels[day][2],labels[day][3])}</h3><div className="abstract-shape"/></div><div><h3>{pick(labels[day][2],labels[day][3])}</h3><p>{t('demos.contentDemo.platformsInstagramLinkedin')}</p><p>{t('demos.contentDemo.formatFocusedPostConsistent')}</p><span className="status-tag">{t('demos.contentDemo.readyReview')}</span></div></div></div>}
