'use client';
// Automation: المكون والتفاعل الخاص بالقسم. التنسيق في Automation.css
import {useSite,Button,Eyebrow} from '../../../shared/site/Site';
import {AutomationDemo} from '../../demos/DemoWidgets';
export default function Automation(){
const {t,href}=useSite();
return (<section className="studio-automation">
<div className="container section automation-layout">
<div>
<Eyebrow dark>{t('04 / أنظمة تتحدث معًا','04 / SYSTEMS THAT WORK TOGETHER')}</Eyebrow>
<h2>{t('اربط الأدوات.','Connect the tools.')}<br/>
<span>{t('واختصر الخطوات.','Simplify the steps.')}</span>
</h2>
<p>{t('من وصول الطلب إلى متابعة تنفيذه، نحول الإجراءات المتكررة إلى تدفقات أوضح. شغّل هذا المثال لتشاهد طريقة العمل.','From intake to follow-up, turn repetitive steps into clearer workflows. Run this illustrative example to explore the process.')}</p>
<Button to="/services/automation-ai" secondary>{t('اكتشف الأتمتة والذكاء الاصطناعي','Explore automation & AI')}</Button>
</div>
<AutomationDemo compact/>
</div>
</section>);
}
