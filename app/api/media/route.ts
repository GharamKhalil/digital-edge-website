import {env} from 'cloudflare:workers';
import {isAdmin,json,sameOrigin} from '../../../lib/server';
import {BodyTooLargeError,readLimitedRequest} from '../../../lib/request-body';

export const dynamic='force-dynamic';
export async function POST(req:Request){
  if(!sameOrigin(req)||!await isAdmin())return json({error:'Unauthorized'},403);
  try{
    const f=(await (await readLimitedRequest(req,5_200_000)).formData()).get('file');
    if(!(f instanceof File)||f.size>5_000_000)return json({error:'الحد ٥ ميجابايت'},400);
    const a=new Uint8Array(await f.arrayBuffer());
    let mime='';
    if(a[0]===0x89&&a[1]===0x50&&a[2]===0x4e&&a[3]===0x47)mime='image/png';
    else if(a[0]===0xff&&a[1]===0xd8)mime='image/jpeg';
    else if(String.fromCharCode(...a.slice(0,4))==='RIFF'&&String.fromCharCode(...a.slice(8,12))==='WEBP')mime='image/webp';
    if(!mime)return json({error:'PNG / JPG / WEBP فقط'},400);
    if(!env.BUCKET)throw Error('Storage unavailable');
    const key='projects/'+crypto.randomUUID();
    await env.BUCKET.put(key,a,{httpMetadata:{contentType:mime}});
    return json({url:'/media/'+key});
  }catch(error){
    if(error instanceof BodyTooLargeError)return json({error:'الحد ٥ ميجابايت'},413);
    return json({error:'تعذر رفع الصورة'},400);
  }
}
