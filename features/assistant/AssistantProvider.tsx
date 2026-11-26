'use client';
// حالة الواجهة فقط؛ لا تخزن المحادثة أو بيانات الرسالة في المتصفح.
import {createContext,useContext,useEffect,useRef,useState,type ReactNode} from 'react';
type AssistantState={open:boolean;visible:boolean;hasOpened:boolean;mode:'chat'|'message';openChat:(trigger?:HTMLElement)=>void;close:()=>void;setMode:(mode:'chat'|'message')=>void;returnFocus:React.MutableRefObject<HTMLElement|null>};
const Context=createContext<AssistantState|null>(null);
export function useAssistant(){const context=useContext(Context);if(!context)throw Error('AssistantProvider is missing');return context}
export function AssistantProvider({children}:{children:ReactNode}){
  const [open,setOpen]=useState(false);
  const [visible,setVisible]=useState(false);
  const [hasOpened,setHasOpened]=useState(false);
  const [mode,setMode]=useState<'chat'|'message'>('chat');
  const returnFocus=useRef<HTMLElement|null>(null);
  useEffect(()=>{setVisible(true)},[]);
  function openChat(trigger?:HTMLElement){
    if(trigger)returnFocus.current=trigger;
    setVisible(true);setHasOpened(true);setOpen(true);
  }
  return <Context.Provider value={{open,visible,hasOpened,mode,openChat,close:()=>setOpen(false),setMode,returnFocus}}>{children}</Context.Provider>;
}
