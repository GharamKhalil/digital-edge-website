// حد خفيف لكل نسخة تشغيل، دون حفظ نصوص المحادثة أو تغيير قاعدة البيانات.
export const CHAT_LIMIT=12;
export const CHAT_WINDOW_MS=10*60*1000;
export function createChatLimiter(){
  const entries=new Map<string,{count:number;until:number}>();
  return (key:string,now=Date.now())=>{
    if(entries.size>=2048)for(const [id,entry] of entries)if(entry.until<=now)entries.delete(id);
    const entry=entries.get(key);
    if(entry&&entry.until>now){
      if(entry.count>=CHAT_LIMIT)return {allowed:false,retryAfter:Math.max(1,Math.ceil((entry.until-now)/1000))};
      entry.count++;return {allowed:true,retryAfter:0};
    }
    if(entries.size>=2048)return {allowed:false,retryAfter:60};
    entries.set(key,{count:1,until:now+CHAT_WINDOW_MS});
    return {allowed:true,retryAfter:0};
  };
}
