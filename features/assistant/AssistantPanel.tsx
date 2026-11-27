'use client';
// واجهة محلية المعرفة؛ تُحمّل عند أول فتح، وتبقى الرسائل والحقول عند التصغير.
import Link from 'next/link';
import {useEffect,useRef,useState} from 'react';
import {X,Minus,Send,ArrowLeft,RotateCcw} from 'lucide-react';
import {brand} from '../../config/brand';
import {useSite} from '../../shared/site/Site';
import {useAssistant} from './AssistantProvider';
import {assistantPrompts} from './knowledge';
import {chatReplySchema} from './contract';
import type {AssistantLink} from './knowledge';
import TeamMessageForm from './TeamMessageForm';
type Message={id:string;role:'user'|'assistant';text:string;links?:AssistantLink[];status?:'loading'|'error';question?:string;code?:string};
export default function AssistantPanel(){
  const {t,href,lang}=useSite();const assistant=useAssistant();
  const dialog=useRef<HTMLDialogElement>(null);const input=useRef<HTMLTextAreaElement>(null);const log=useRef<HTMLDivElement>(null);const controller=useRef<AbortController|null>(null);const lock=useRef(false);
  const [messages,setMessages]=useState<Message[]>([]);const [draft,setDraft]=useState('');const [busy,setBusy]=useState(false);
  useEffect(()=>{
    if(!assistant.open)return;
    const modal=dialog.current;modal?.showModal();
    const previous=document.body.style.overflow;document.body.style.overflow='hidden';
    return()=>{modal?.close();document.body.style.overflow=previous;const target=assistant.returnFocus.current;const fallback=document.querySelector<HTMLButtonElement>('.header-chat');(target?.isConnected?target:fallback)?.focus({preventScroll:true})};
  },[assistant.open,assistant.returnFocus]);
  useEffect(()=>{
    if(!assistant.open)return;
    if(assistant.mode==='chat')input.current?.focus();
    else dialog.current?.querySelector<HTMLInputElement>('.team-message-form input')?.focus();
  },[assistant.open,assistant.mode]);
  useEffect(()=>{
    const viewport=window.visualViewport;
    function resize(){
      const height=viewport?.height||window.innerHeight,top=viewport?.offsetTop||0;
      dialog.current?.style.setProperty('--assistant-vh',height+'px');
      if(dialog.current)dialog.current.style.top=top+Math.max(12,height-Math.min(660,height-24)-16)+'px';
    }
    resize();viewport?.addEventListener('resize',resize);viewport?.addEventListener('scroll',resize);window.addEventListener('resize',resize);
    return()=>{viewport?.removeEventListener('resize',resize);viewport?.removeEventListener('scroll',resize);window.removeEventListener('resize',resize);controller.current?.abort()};
  },[]);
  useEffect(()=>{if(log.current)log.current.scrollTop=log.current.scrollHeight},[messages,busy,assistant.mode]);
  async function send(question:string,retryId?:string){
    const text=question.trim();if(lock.current||text.length<2||text.length>600)return;
    lock.current=true;setBusy(true);setDraft('');
    const id=retryId||crypto.randomUUID();
    setMessages(previous=>retryId?previous.map(message=>message.id===retryId?{...message,text:'',status:'loading',code:undefined}:message):[...previous.slice(-22),{id:crypto.randomUUID(),role:'user',text},{id,role:'assistant',text:'',status:'loading',question:text}]);
    const abort=new AbortController();controller.current=abort;const timeout=setTimeout(()=>abort.abort(),15000);
    try{
      const response=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:text,lang}),signal:abort.signal});
      const body:unknown=await response.json();
      const parsed=chatReplySchema.safeParse(body);
      if(!response.ok||!parsed.success)throw Error(response.status===429?'rate_limit':'connection');
      setMessages(previous=>previous.map(message=>message.id===id?{id,role:'assistant',text:parsed.data.answer,links:parsed.data.links}:message));
    }catch(error){setMessages(previous=>previous.map(message=>message.id===id?{...message,status:'error',code:error instanceof Error?error.message:'connection'}:message))}
    finally{clearTimeout(timeout);lock.current=false;setBusy(false);controller.current=null}
  }
  return <dialog ref={dialog} className="assistant-dialog" dir={lang==='ar'?'rtl':'ltr'} aria-labelledby="assistant-title"
    onCancel={event=>{event.preventDefault();assistant.close()}}
    onClick={event=>{if(event.target!==event.currentTarget)return;const rect=event.currentTarget.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)assistant.close()}}>
    <header className="assistant-panel-header"><img src={brand.robot} width={40} height={42} alt=""/><div><h2 id="assistant-title">{t('مساعد ديجيتال إيدج','Digital Edge assistant')}</h2><span>{t('إجابات من معلومات الموقع','Answers from site information')}</span></div><button type="button" onClick={assistant.close} aria-label={t('تصغير المحادثة','Minimize chat')}><Minus size={18}/></button><button type="button" onClick={assistant.close} aria-label={t('إغلاق المحادثة','Close chat')}><X size={20}/></button></header>
    <div className="assistant-mode-bar"><button type="button" aria-pressed={assistant.mode==='chat'} onClick={()=>assistant.setMode('chat')}>{t('المحادثة','Chat')}</button><button type="button" aria-pressed={assistant.mode==='message'} onClick={()=>assistant.setMode('message')}>{t('إرسال رسالة للفريق','Send a message to the team')}</button></div>
    <div className="assistant-chat-view" hidden={assistant.mode!=='chat'}>
      <p className="assistant-disclosure">{t('مساعد معلومات محلي، دون اتصال بنموذج ذكاء اصطناعي أو موظف مباشر. لا يحدد أسعارًا أو مواعيد غير معتمدة.','A local information assistant, not a connected AI model or a live agent. It does not promise prices or delivery dates.')}</p>
      <div ref={log} className="assistant-log" role="log" aria-live="polite" aria-relevant="additions text" aria-label={t('سجل المحادثة','Chat history')}>
        <div className="assistant-message"><p>{t('مرحبًا بك في ديجيتال إيدج! كيف أساعدك في استكشاف خدماتنا؟','Welcome to Digital Edge! How can I help you explore our services?')}</p></div>
        {messages.map(message=><div key={message.id} className={'assistant-message '+(message.role==='user'?'from-user':'')}>
          {message.status==='loading'?<p role="status">{t('جارٍ البحث في معلومات الموقع…','Checking site information…')}</p>:message.status==='error'?<div><p role="alert">{message.code==='rate_limit'?t('بلغت حد الاستخدام المؤقت. حاول لاحقًا أو أرسل رسالة للفريق.','The temporary usage limit was reached. Try later or send a message to the team.'):t('تعذر تحميل الرد. يمكنك إعادة المحاولة.','Could not load the reply. You can retry.')}</p><button className="assistant-retry" type="button" disabled={busy} onClick={()=>send(message.question||'',message.id)}><RotateCcw size={14}/>{t('إعادة المحاولة','Retry')}</button></div>:<><p>{message.text}</p>{message.links&&<div className="assistant-answer-links">{message.links.map(link=><Link key={link.href} href={href(link.href)}>{link.label}<ArrowLeft size={13}/></Link>)}</div>}</>}
        </div>)}
      </div>
      <div className="assistant-prompts" aria-label={t('اقتراحات للأسئلة','Suggested questions')}>{assistantPrompts.map(([ar,en])=><button type="button" key={en} disabled={busy} onClick={()=>send(t(ar,en))}>{t(ar,en)}</button>)}</div>
      <form className="assistant-compose" onSubmit={event=>{event.preventDefault();send(draft)}} aria-busy={busy}>
        <label className="sr-only" htmlFor="assistant-input">{t('اكتب سؤالك','Type your question')}</label><textarea ref={input} id="assistant-input" value={draft} rows={2} maxLength={600} disabled={busy} placeholder={t('اكتب سؤالك…','Type your question…')} onChange={event=>setDraft(event.target.value)} onKeyDown={event=>{if(event.key==='Enter'&&!event.shiftKey&&!event.nativeEvent.isComposing){event.preventDefault();event.currentTarget.form?.requestSubmit()}}}/>
        <button type="submit" disabled={busy||draft.trim().length<2} aria-label={t('إرسال السؤال','Send question')}><Send size={20}/></button>
      </form><small className="assistant-input-hint">{t('Enter للإرسال · Shift+Enter لسطر جديد','Enter to send · Shift+Enter for a new line')}</small>
    </div>
    <div className="assistant-team-view" hidden={assistant.mode!=='message'}><TeamMessageForm/></div>
    <footer className="assistant-panel-footer"><Link href={href('/contact')}>{t('صفحة التواصل','Contact page')}</Link></footer>
  </dialog>;
}
