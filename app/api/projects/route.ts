import {getDb} from '../../../db';
import {projects} from '../../../db/schema';
import {isAdmin,json,listProjects,sameOrigin,safeUrl} from '../../../lib/server';
import {z} from 'zod';
import {isReservedProjectSlug} from '../../../content/access';
import {isServiceId,normalizeServiceId} from '../../../content/catalog/services';
import {BodyTooLargeError,readLimitedRequest} from '../../../lib/request-body';
export const dynamic='force-dynamic';
export async function GET(req:Request){const all=new URL(req.url).searchParams.has('all');if(all&&!await isAdmin())return json({error:'Unauthorized'},403);return json(await listProjects(all));}
const schema=z.object({id:z.string().max(100).optional(),slug:z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(100),title:z.string().min(2).max(180),titleEn:z.string().max(180).optional(),description:z.string().min(5).max(1000),descriptionEn:z.string().max(1000).optional(),category:z.string().max(80).transform(value=>normalizeServiceId(value)??value).refine(isServiceId,'Unknown service'),kind:z.enum(['demo','team','client']),cover:z.string().min(1).max(2000).refine(safeUrl),challenge:z.string().max(5000).optional(),scope:z.string().max(5000).optional(),gallery:z.array(z.string().max(2000).refine(safeUrl)).max(12).optional(),demo:z.string().max(80).optional(),url:z.string().max(2000).refine(safeUrl).optional(),demoUrl:z.string().max(2000).refine(safeUrl).optional(),videoUrl:z.string().max(2000).refine(safeUrl).optional(),order:z.number().int().min(0).max(10000).optional(),featured:z.boolean().optional(),published:z.boolean(),archived:z.boolean().optional()});
export async function POST(req:Request){
  if(!sameOrigin(req)||!await isAdmin())return json({error:'Unauthorized'},403);
  try{
    const bounded=await readLimitedRequest(req,60000);
    const d=schema.parse(await bounded.json());
    const id=d.id||crypto.randomUUID();
    // صفحة تفاصيل الأعمال تعطي أولوية للسجل التجريبي؛ امنع رابطًا يحجب عمل الإدارة.
    if(isReservedProjectSlug(d.slug)||(await listProjects(true)).some(p=>p.slug===d.slug&&p.id!==id))
      return json({error:'رابط المشروع مستخدم بالفعل.'},409);
    const item={...d,id};
    const values={slug:d.slug,data:JSON.stringify(item),published:d.published?1:0,archived:d.archived?1:0,updatedAt:new Date().toISOString()};
    await getDb().insert(projects).values({id,...values}).onConflictDoUpdate({target:projects.id,set:values});
    return json(item);
  }catch(e){
    if(e instanceof BodyTooLargeError)return json({error:'Too large'},413);
    return json({error:e instanceof z.ZodError?'راجع الحقول المطلوبة والروابط.':'تعذر الحفظ. تأكد من عدم تكرار رابط المشروع.'},400);
  }
}
