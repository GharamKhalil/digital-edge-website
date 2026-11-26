'use client';
// Goals: المكون والتفاعل الخاص بالقسم. التنسيق في Goals.css
import {useState} from 'react';
import {Check,Plus} from 'lucide-react';
import {useSite,Button,Eyebrow} from '../../../shared/site/Site';
import {homeGoals as goals} from '../content';
export default function Goals(){
const {t,href}=useSite();
const [goal,setGoal]=useState(0);
return (<section className="container section studio-goals">
<div>
<Eyebrow>{t('لنجعل البداية أسهل','LET’S FIND YOUR STARTING POINT')}</Eyebrow>
<h2>{t('أين تقف فكرتك اليوم؟','Where does your idea stand today?')}</h2>
<p>{t('اختر ما يناسبك، ولنقرّب الخطوة التالية.','Choose a starting point and find a practical next step.')}</p>
</div>
<div>{goals.map((g,i)=>
<button key={i} className={goal===i?'active':''} onClick={()=>setGoal(i)} aria-expanded={goal===i}>
<span>0{i+1}</span>
<div>
<h3>{t(g[0],g[1])}</h3>{goal===i&&<p>{t(g[2],g[3])}</p>}</div>{goal===i?<Check size={18}/>:<Plus size={18}/>}</button>)}<Button to={goals[goal][4]}>{t('لنبدأ من هنا','Let’s start here')}</Button>
</div>
</section>);
}
