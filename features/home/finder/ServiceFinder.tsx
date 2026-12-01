'use client';
import {useRef,useState} from 'react';
import {services} from '../../../content/services';
import {useSite,Button,Eyebrow} from '../../../shared/site/Site';
import {finderQuestions,recommendService} from './content';
export default function ServiceFinder(){
 const {t, pick}=useSite();const [answers,setAnswers]=useState({goal:'',audience:'',stage:''});const [shown,setShown]=useState(false);const result=useRef<HTMLDivElement>(null);
 const slug=recommendService(answers);const service=services.find(service=>service.slug===slug);
 return <section className="home-finder section" id="service-finder"><div className="container finder-layout"><div><Eyebrow>{t('home.serviceFinder.firstStep')}</Eyebrow><h2>{t('home.serviceFinder.whatDoesProjectNeed')}</h2><p>{t('home.serviceFinder.threeShortQuestionsClearer')}</p></div>
 <form className="finder-form" onSubmit={event=>{event.preventDefault();setShown(true);requestAnimationFrame(()=>result.current?.focus())}}><div className="finder-questions">{finderQuestions.map((question,index)=><label key={question.id} htmlFor={'finder-'+question.id}><span>0{index+1} · {pick(question.ar,question.en)}</span><select id={'finder-'+question.id} required value={answers[question.id]} onChange={event=>{setAnswers(previous=>({...previous,[question.id]:event.target.value}));setShown(false)}}><option value="">{t('home.serviceFinder.chooseAnswer')}</option>{question.options.map(([value,ar,en])=><option key={value} value={value}>{pick(ar,en)}</option>)}</select></label>)}</div><button className="btn" type="submit">{t('home.serviceFinder.showMySuggestion')} ←</button>
 {shown&&service&&<div className="finder-result" tabIndex={-1} ref={result} role="status"><small>{t('home.serviceFinder.startingPointDiscuss')}</small><h3>{pick(service.ar,service.en)}</h3><p>{pick(service.description,service.descriptionEn)} {answers.stage==='existing'?t('home.serviceFinder.reviewExistingProjectBefore'):t('home.serviceFinder.defineInitialScopePriorities')}</p><Button to={'/project-builder?service='+service.slug+'&reference=service-finder'}>{t('home.serviceFinder.startService')}</Button></div>}</form></div></section>;
}
