'use client';
import {useRef,useState} from 'react';
import {services} from '../../../content/services';
import {useSite,Button,Eyebrow} from '../../../shared/site/Site';
import {finderQuestions,recommendService} from './content';
export default function ServiceFinder(){
 const {t}=useSite();const [answers,setAnswers]=useState({goal:'',audience:'',stage:''});const [shown,setShown]=useState(false);const result=useRef<HTMLDivElement>(null);
 const slug=recommendService(answers);const service=services.find(service=>service.slug===slug);
 return <section className="home-finder section" id="service-finder"><div className="container finder-layout"><div><Eyebrow>{t('خطوتك الأولى','YOUR FIRST STEP')}</Eyebrow><h2>{t('ما الخدمة المناسبة لمشروعك؟','What does your project need?')}</h2><p>{t('ثلاثة أسئلة قصيرة لنقطة بداية أوضح. نراجع النطاق النهائي معك.','Three short questions for a clearer starting point. We review the final scope together.')}</p></div>
 <form className="finder-form" onSubmit={event=>{event.preventDefault();setShown(true);requestAnimationFrame(()=>result.current?.focus())}}><div className="finder-questions">{finderQuestions.map((question,index)=><label key={question.id} htmlFor={'finder-'+question.id}><span>0{index+1} · {t(question.ar,question.en)}</span><select id={'finder-'+question.id} required value={answers[question.id]} onChange={event=>{setAnswers(previous=>({...previous,[question.id]:event.target.value}));setShown(false)}}><option value="">{t('اختر الإجابة','Choose an answer')}</option>{question.options.map(([value,ar,en])=><option key={value} value={value}>{t(ar,en)}</option>)}</select></label>)}</div><button className="btn" type="submit">{t('اعرض الاقتراح','Show my suggestion')} ←</button>
 {shown&&service&&<div className="finder-result" tabIndex={-1} ref={result} role="status"><small>{t('نقترح أن نبدأ بـ','A starting point to discuss')}</small><h3>{t(service.ar,service.en)}</h3><p>{t(service.description,service.descriptionEn)} {answers.stage==='existing'?t('نراجع المشروع الحالي قبل تحديد التحسينات.','We review the existing project before defining improvements.'):t('نحدد النسخة الأولى والأولويات معك.','We define the initial scope and priorities together.')}</p><Button to={'/project-builder?service='+service.slug+'&reference=service-finder'}>{t('ابدأ بهذه الخدمة','Start with this service')}</Button></div>}</form></div></section>;
}
