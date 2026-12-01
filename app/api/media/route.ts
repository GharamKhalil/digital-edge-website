import {env} from 'cloudflare:workers';
import {audit,isAdmin,json,sameOrigin} from '../../../lib/server';
import {BodyTooLargeError,readLimitedRequest} from '../../../lib/request-body';
import {mediaKey,sniffImage} from '../../../lib/upload';
import {languageFromRequest} from '../../../shared/site/language';
import {translate} from '../../../shared/site/messages';

export const dynamic='force-dynamic';
export async function POST(req:Request){
  const lang=languageFromRequest(req);
  if(!sameOrigin(req)||!await isAdmin())return json({error:'Unauthorized'},403);
  try{
    const f=(await (await readLimitedRequest(req,5_200_000)).formData()).get('file');
    if(!(f instanceof File)||f.size>5_000_000)return json({error:translate(lang,'admin.errors.imageTooLarge')},400);
    const bytes=new Uint8Array(await f.arrayBuffer());
    const mime=sniffImage(bytes);
    if(!mime)return json({error:translate(lang,'admin.errors.imageType')},400);
    if(!env.BUCKET)throw Error('Storage unavailable');
    // المفتاح من بصمة المحتوى: لا يتكرر الملف نفسه، ولا يدخل اسم المستخدم في التخزين.
    const key=await mediaKey(bytes);
    if(!await env.BUCKET.head(key)){
      await env.BUCKET.put(key,bytes,{httpMetadata:{contentType:mime}});
      audit('media.upload',{key,size:bytes.byteLength});
    }
    return json({url:'/media/'+key});
  }catch(error){
    if(error instanceof BodyTooLargeError)return json({error:translate(lang,'admin.errors.imageTooLarge')},413);
    return json({error:translate(lang,'admin.errors.uploadFailed')},400);
  }
}
