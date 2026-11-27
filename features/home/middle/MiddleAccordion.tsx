'use client';
import {useState} from 'react';
import {Plus} from 'lucide-react';
export default function MiddleAccordion({items,idPrefix}:{items:{q:string;a:string}[];idPrefix:string}){
 const id=idPrefix;const [active,setActive]=useState<number|null>(0);
 return <div className="middle-accordion">{items.map((item,index)=><div className={'middle-faq-item'+(active===index?' is-open':'')} key={item.q}>
  <h3><button type="button" id={id+'-question-'+index} aria-expanded={active===index} aria-controls={id+'-answer-'+index} onClick={()=>setActive(active===index?null:index)}><span>{item.q}</span><Plus size={19} aria-hidden="true"/></button></h3>
  <div className="middle-faq-answer" id={id+'-answer-'+index} role="region" aria-labelledby={id+'-question-'+index} aria-hidden={active!==index} inert={active!==index}><div><p>{item.a}</p></div></div>
 </div>)}</div>;
}
