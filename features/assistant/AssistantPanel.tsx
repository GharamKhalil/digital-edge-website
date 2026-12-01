'use client';
// نافذة المساعد: محادثة تعتمد على قاعدة المعرفة (knowledge-base) عبر /api/chat، ونموذج «إرسال رسالة للفريق».
// تبقى الرسائل والحقول عند التصغير؛ لا تُحفظ المحادثة في المتصفح بعد إغلاق الصفحة.
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {useEffect, useRef, useState} from 'react';
import {X, Minus, Send, ArrowLeft, ArrowRight, RotateCcw, MessageCircle, Mail, RefreshCw} from 'lucide-react';
import {brand} from '../../config/brand';
import settings from '../../knowledge-base/settings.json';
import {newId} from '../../lib/uuid';
import {useSite} from '../../shared/site/Site';
import {useAssistant} from './AssistantProvider';
import {chatReplySchema, type ChatReply} from './contract';
import TeamMessageForm, {type TeamPrefill} from './TeamMessageForm';

type Message = {id: string; role: 'user' | 'assistant'; text: string; status?: 'loading' | 'error'; question?: string; code?: string; reply?: ChatReply};

export default function AssistantPanel() {
  const {t, href, lang} = useSite();
  const assistant = useAssistant();
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null); const input = useRef<HTMLTextAreaElement>(null); const log = useRef<HTMLDivElement>(null);
  const controller = useRef<AbortController | null>(null); const lock = useRef(false);
  const conversation = useRef('');
  const [messages, setMessages] = useState<Message[]>([]); const [draft, setDraft] = useState(''); const [busy, setBusy] = useState(false);
  const [prefill, setPrefill] = useState<TeamPrefill>({message: '', transcript: []});
  const Forward = lang === 'ar' ? ArrowLeft : ArrowRight;
  useEffect(() => {
    if (!assistant.open) return;
    const modal = dialog.current; modal?.showModal();
    const previous = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { modal?.close(); document.body.style.overflow = previous; const target = assistant.returnFocus.current; const fallback = document.querySelector<HTMLButtonElement>('.header-chat'); (target?.isConnected ? target : fallback)?.focus({preventScroll: true}); };
  }, [assistant.open, assistant.returnFocus]);
  useEffect(() => {
    if (!assistant.open) return;
    if (assistant.mode === 'chat') input.current?.focus();
    else dialog.current?.querySelector<HTMLElement>('.team-message-form input:not([type=checkbox]), .team-message-form textarea')?.focus();
  }, [assistant.open, assistant.mode]);
  useEffect(() => {
    const viewport = window.visualViewport;
    function resize() {
      const height = viewport?.height || window.innerHeight, top = viewport?.offsetTop || 0;
      dialog.current?.style.setProperty('--assistant-vh', height + 'px');
      if (dialog.current) dialog.current.style.top = top + Math.max(12, height - Math.min(660, height - 24) - 16) + 'px';
    }
    resize(); viewport?.addEventListener('resize', resize); viewport?.addEventListener('scroll', resize); window.addEventListener('resize', resize);
    return () => { viewport?.removeEventListener('resize', resize); viewport?.removeEventListener('scroll', resize); window.removeEventListener('resize', resize); controller.current?.abort(); };
  }, []);
  useEffect(() => { if (log.current) log.current.scrollTop = log.current.scrollHeight; }, [messages, busy, assistant.mode]);

  /** آخر رسائل مكتملة، ترسل مع كل سؤال ليتذكر المساعد سياق المحادثة. */
  function history(list: Message[]) {
    return list.filter(message => !message.status && message.text).slice(-12).map(message => ({role: message.role, text: message.text.slice(0, 1200), ...(message.reply?.topic ? {topic: message.reply.topic.id} : {})}));
  }
  async function send(question: string, retryId?: string) {
    const text = question.trim(); if (lock.current || text.length < 2 || text.length > 600) return;
    lock.current = true; setBusy(true); setDraft('');
    conversation.current ||= newId();
    const id = retryId || newId();
    // السياق: كل ما قبل السؤال الحالي (عند إعادة المحاولة: ما قبل السؤال الذي فشل رده).
    const previous = messages.slice(0, retryId ? Math.max(0, messages.findIndex(message => message.id === retryId) - 1) : messages.length);
    setMessages(list => retryId ? list.map(message => message.id === retryId ? {...message, text: '', status: 'loading', code: undefined} : message) : [...list.slice(-22), {id: newId(), role: 'user', text}, {id, role: 'assistant', text: '', status: 'loading', question: text}]);
    const abort = new AbortController(); controller.current = abort; const timeout = setTimeout(() => abort.abort(), 20000);
    try {
      const response = await fetch('/api/chat', {method: 'POST', headers: {'Content-Type': 'application/json'}, signal: abort.signal,
        body: JSON.stringify({message: text, lang, conversationId: conversation.current, messageId: id, page: pathname, history: history(previous)})});
      const body: unknown = await response.json();
      const parsed = chatReplySchema.safeParse(body);
      if (!response.ok || !parsed.success) throw Error(response.status === 429 ? 'rate_limit' : response.status === 503 ? 'unavailable' : 'connection');
      setMessages(list => list.map(message => message.id === id ? {id, role: 'assistant', text: parsed.data.answer, reply: parsed.data, question: text} : message));
    } catch (error) { setMessages(list => list.map(message => message.id === id ? {...message, status: 'error', code: error instanceof Error ? error.message : 'connection'} : message)); }
    finally { clearTimeout(timeout); lock.current = false; setBusy(false); controller.current = null; }
  }
  /** ينقل سؤالًا لم يجد إجابة إلى نموذج «رسالة للفريق» مع سجل المحادثة. */
  function toTeam(question: string) {
    setPrefill({message: question, transcript: history(messages)});
    assistant.setMode('message');
  }
  function restart() {
    controller.current?.abort(); conversation.current = ''; setMessages([]); setDraft('');
    requestAnimationFrame(() => input.current?.focus());
  }
  const last = [...messages].reverse().find(message => message.role === 'assistant' && message.reply);
  const starters = settings.suggestions[lang];
  return <dialog ref={dialog} className="assistant-dialog" dir={lang === 'ar' ? 'rtl' : 'ltr'} aria-labelledby="assistant-title"
    onCancel={event => { event.preventDefault(); assistant.close(); }}
    onClick={event => { if (event.target !== event.currentTarget) return; const rect = event.currentTarget.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) assistant.close(); }}>
    <header className="assistant-panel-header"><img src={brand.robot} width={40} height={42} alt=""/><div><h2 id="assistant-title">{t('assistant.panel.digitalEdgeAssistant')}</h2><span>{t('assistant.panel.answersSiteInformation')}</span></div><button type="button" onClick={assistant.close} aria-label={t('assistant.panel.minimizeChat')}><Minus size={18}/></button><button type="button" onClick={assistant.close} aria-label={t('assistant.panel.closeChat')}><X size={20}/></button></header>
    <div className="assistant-mode-bar"><button type="button" aria-pressed={assistant.mode === 'chat'} onClick={() => assistant.setMode('chat')}>{t('assistant.panel.chat')}</button><button type="button" aria-pressed={assistant.mode === 'message'} onClick={() => assistant.setMode('message')}>{t('assistant.panel.sendMessageTeam')}</button></div>
    <div className="assistant-chat-view" hidden={assistant.mode !== 'chat'}>
      <p className="assistant-disclosure">{t('assistant.panel.disclosure')}</p>
      <div ref={log} className="assistant-log" role="log" aria-live="polite" aria-relevant="additions text" aria-label={t('assistant.panel.chatHistory')}>
        <div className="assistant-message"><p>{settings.messages.greeting[lang]}</p></div>
        {!messages.length && <div className="assistant-starters" aria-label={t('assistant.panel.suggestedQuestions')}>{starters.map(question => <button type="button" key={question} disabled={busy} onClick={() => send(question)}>{question}</button>)}</div>}
        {messages.map(message => <div key={message.id} className={'assistant-message ' + (message.role === 'user' ? 'from-user' : '') + (message.reply?.kind === 'unknown' ? ' is-unknown' : '')}>
          {message.status === 'loading'
            ? <p className="assistant-typing" role="status"><span aria-hidden="true"><i/><i/><i/></span><span className="sr-only">{t('assistant.panel.typing')}</span></p>
            : message.status === 'error'
              ? <div><p role="alert">{message.code === 'rate_limit' ? t('assistant.panel.temporaryUsageLimitWas') : message.code === 'unavailable' ? t('assistant.panel.unavailable') : t('assistant.panel.couldLoadReplyRetry')}</p><button className="assistant-retry" type="button" disabled={busy} onClick={() => send(message.question || '', message.id)}><RotateCcw size={14}/>{t('assistant.panel.retry')}</button></div>
              : <>
                <p dir="auto">{message.text}</p>
                {!!message.reply?.links.length && <div className="assistant-answer-links">{message.reply.links.map(link => link.href.startsWith('/')
                  ? <Link key={link.href} href={href(link.href)} onClick={() => assistant.close()}>{link.label}<Forward size={13}/></Link>
                  : <a key={link.href} href={link.href} target={link.href.startsWith('https:') ? '_blank' : undefined} rel="noopener noreferrer">{link.label}<Forward size={13}/></a>)}</div>}
                {message.reply?.kind === 'unknown' && <div className="assistant-escalate">
                  {message.reply.whatsapp && <a className="assistant-whatsapp" href={message.reply.whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle size={16}/>{t('assistant.panel.whatsapp')}</a>}
                  <button type="button" className="assistant-to-team" onClick={() => toTeam(message.question || '')}><Mail size={15}/>{t('assistant.panel.sendToTeam')}</button>
                </div>}
              </>}
        </div>)}
        {last?.reply && !busy && last === messages[messages.length - 1] && last.reply.suggestions.length > 0 && <div className="assistant-followups" aria-label={t('assistant.panel.followUps')}>{last.reply.suggestions.map(question => <button type="button" key={question} onClick={() => send(question)}>{question}</button>)}</div>}
      </div>
      {messages.length > 0 && <div className="assistant-prompts" aria-label={t('assistant.panel.suggestedQuestions')}>{starters.map(question => <button type="button" key={question} disabled={busy} onClick={() => send(question)}>{question}</button>)}</div>}
      <form className="assistant-compose" onSubmit={event => { event.preventDefault(); send(draft); }} aria-busy={busy}>
        <label className="sr-only" htmlFor="assistant-input">{t('assistant.panel.typeQuestion')}</label><textarea ref={input} id="assistant-input" dir="auto" value={draft} rows={2} maxLength={600} disabled={busy} placeholder={t('assistant.panel.inputPlaceholder')} onChange={event => setDraft(event.target.value)} onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); event.currentTarget.form?.requestSubmit(); } }}/>
        <button type="submit" disabled={busy || draft.trim().length < 2} aria-label={t('assistant.panel.sendQuestion')}><Send size={20}/></button>
      </form><small className="assistant-input-hint">{t('assistant.panel.enterSendShiftEnter')}</small>
    </div>
    <div className="assistant-team-view" hidden={assistant.mode !== 'message'}><TeamMessageForm prefill={prefill} onBack={() => assistant.setMode('chat')}/></div>
    <footer className="assistant-panel-footer"><Link href={href('/contact')} onClick={() => assistant.close()}>{t('assistant.panel.contactPage')}</Link>{messages.length > 0 && <button type="button" className="assistant-restart" onClick={restart}><RefreshCw size={13}/>{t('assistant.panel.restart')}</button>}</footer>
  </dialog>;
}
