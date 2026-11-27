import {z} from 'zod';
import {chatRequestSchema as schema} from '../../../features/assistant/contract';
import {sameOrigin,json} from '../../../lib/server';
import {answerQuestion} from '../../../features/assistant/knowledge';
import {createChatLimiter} from '../../../features/assistant/rate-limit';
import {BodyTooLargeError,readLimitedRequest} from '../../../lib/request-body';
export const dynamic='force-dynamic';
const limit=createChatLimiter();
export async function POST(req:Request){
  if(!sameOrigin(req))return json({code:'origin'},403);
  let data:z.infer<typeof schema>;
  try{
    const text=await (await readLimitedRequest(req,4096)).text();
    data=schema.parse(JSON.parse(text));
  }catch(error){return error instanceof BodyTooLargeError?json({code:'too_large'},413):json({code:'invalid'},400)}
  const address=req.headers.get('cf-connecting-ip')||'local';
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(address));
  const key=Array.from(new Uint8Array(digest)).map(byte=>byte.toString(16).padStart(2,'0')).join('');
  const result=limit(key);
  if(!result.allowed)return Response.json({code:'rate_limit',retryAfter:result.retryAfter},{status:429,headers:{'Cache-Control':'no-store','Retry-After':String(result.retryAfter)}});
  return json(answerQuestion(data.message,data.lang));
}
