'use client';
import {useRef,useState} from 'react';
import { useSite, SectionHeading, Button } from '../../../shared/site/Site';
import { workflow } from '../../../content/workflow';
export default function ProcessSummary() {
  const { t,lang } = useSite();
  const [active,setActive]=useState(0);
  const tabs=useRef<(HTMLButtonElement|null)[]>([]);
  return <section className="section home-process">
    <div className="container">
      <SectionHeading label={t('طريقة العمل', 'OUR PROCESS')} title={t('خطوات واضحة من البداية إلى التسليم', 'Clear steps from discovery to handover')} />
      <div className="process-band"><div className="process-summary" role="tablist" aria-label={t('مراحل العمل','Project stages')}>
        {workflow.map((stage, index) => <button type="button" role="tab" key={stage.en} ref={element=>{tabs.current[index]=element}} id={'process-tab-'+index} aria-selected={active===index} aria-controls={'process-panel-'+index} tabIndex={active===index?0:-1} onClick={()=>setActive(index)} onKeyDown={event=>{let next=index;if(event.key==='Home')next=0;else if(event.key==='End')next=workflow.length-1;else if(event.key==='ArrowRight'||event.key==='ArrowLeft')next=(index+(event.key==='ArrowRight'?1:-1)*(lang==='ar'?-1:1)+workflow.length)%workflow.length;else return;event.preventDefault();setActive(next);tabs.current[next]?.focus({preventScroll:true})}}>
          <span className="step-number" aria-hidden="true">0{index + 1}</span>
          <strong>
            {t(stage.ar, stage.en)}
          </strong>
        </button>)}
      </div><div className="process-panels">{workflow.map((stage,index)=><div id={'process-panel-'+index} key={stage.en} role="tabpanel" aria-labelledby={'process-tab-'+index} aria-hidden={active!==index} inert={active!==index} className={active===index?'is-selected':''}><p>{t(stage.desc,stage.descEn)}</p><span>{t('المخرج: ','Deliverable: ')}{t(stage.deliver,stage.deliverEn)}</span></div>)}</div></div>
      <div className="section-action">
        <Button to="/about#process" secondary>
          {t('تفاصيل طريقة عملنا', 'How we work in detail')}
        </Button>
      </div>
    </div>
  </section>;
}
