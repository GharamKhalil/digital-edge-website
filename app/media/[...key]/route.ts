import {env} from 'cloudflare:workers';
import {isAdmin,isPublicProjectMedia} from '../../../lib/server';
// المرفقات الخاصة للمالكة فقط. صور المشاريع عامة حين يستخدمها مشروع منشور؛ صور المسودات والمؤرشف للمالكة فقط.
const PROJECT_KEY=/^projects\/(?:[0-9a-f]{64}|[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})$/;
const missing=()=>new Response('Not found',{status:404,headers:{'Cache-Control':'no-store'}});
export async function GET(req:Request,{params}:{params:Promise<{key:string[]}>}){
  const {key}=await params;
  const name=key.join('/');
  const isPrivate=name.startsWith('private/');
  if(isPrivate&&!await isAdmin())return new Response('Forbidden',{status:403});
  if(!isPrivate&&!PROJECT_KEY.test(name))return missing();
  let cache=isPrivate?'no-store':'public, max-age=300';
  if(!isPrivate&&!await isPublicProjectMedia(name)){
    if(!await isAdmin())return missing();
    cache='private, no-store';
  }
  if(!env.BUCKET)return new Response('Unavailable',{status:503});
  const obj=await env.BUCKET.get(name);
  if(!obj)return missing();
  return new Response(obj.body,{headers:{'Content-Type':obj.httpMetadata?.contentType||'application/octet-stream','X-Content-Type-Options':'nosniff','Cache-Control':cache,...(isPrivate?{'Content-Disposition':'attachment; filename="attachment"'}:{})}});
}
