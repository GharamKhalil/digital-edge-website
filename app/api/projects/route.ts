import {getDb} from '../../../db';
import {projects} from '../../../db/schema';
import {audit,isAdmin,json,listProjects,sameOrigin} from '../../../lib/server';
import {z} from 'zod';
import {isReservedProjectSlug} from '../../../content/access';
import {nextPreviousSlugs,projectSchema,publishProblems} from '../../../lib/project-schema';
import {BodyTooLargeError,readLimitedRequest} from '../../../lib/request-body';
import {languageFromRequest} from '../../../shared/site/language';
import {translate} from '../../../shared/site/messages';
export const dynamic='force-dynamic';
export async function GET(req:Request){const all=new URL(req.url).searchParams.has('all');if(all&&!await isAdmin())return json({error:'Unauthorized'},403);return json(await listProjects(all));}
export async function POST(req:Request){
  if(!sameOrigin(req)||!await isAdmin())return json({error:'Unauthorized'},403);
  const lang=languageFromRequest(req);
  try{
    // الحد يتسع لحقول دراسة الحالة العربية والإنجليزية كاملة.
    const bounded=await readLimitedRequest(req,120000);
    const d=projectSchema.parse(await bounded.json());
    const live=d.published&&!d.archived;
    if(live){
      const problems=publishProblems(d);
      if(problems.length)return json({error:translate(lang,'admin.errors.completeBeforePublishing',{fields:problems.map(problem=>problem[lang]).join(lang==='ar'?'، ':', ')}),problems},422);
    }
    const id=d.id||crypto.randomUUID();
    const existing=await listProjects(true);
    const stored=existing.find(project=>project.id===id);
    // صفحة تفاصيل الأعمال تعطي أولوية للسجل التجريبي؛ امنع رابطًا يحجب عمل الإدارة أو رابطًا محوّلًا لمشروع آخر.
    if(isReservedProjectSlug(d.slug)||existing.some(p=>p.id!==id&&(p.slug===d.slug||p.previousSlugs?.includes(d.slug))))
      return json({error:translate(lang,'admin.errors.slugTaken')},409);
    const now=new Date().toISOString();
    const wasPublished=!!(stored?.everPublished||stored?.published);
    // createdAt وpreviousSlugs وeverPublished يحددها الخادم من السجل المخزن، لا من إرسال العميل.
    const item={...d,id,createdAt:stored?.createdAt??now,everPublished:wasPublished||live,
      previousSlugs:nextPreviousSlugs(stored&&{slug:stored.slug,previousSlugs:stored.previousSlugs,everPublished:wasPublished},d.slug)};
    const values={slug:d.slug,data:JSON.stringify(item),published:d.published?1:0,archived:d.archived?1:0,updatedAt:now};
    await getDb().insert(projects).values({id,...values}).onConflictDoUpdate({target:projects.id,set:values});
    audit('project.save',{id,published:d.published,archived:!!d.archived});
    return json(item);
  }catch(e){
    if(e instanceof BodyTooLargeError)return json({error:'Too large'},413);
    return json({error:translate(lang,e instanceof z.ZodError?'admin.errors.reviewFields':'admin.errors.saveFailed')},400);
  }
}
