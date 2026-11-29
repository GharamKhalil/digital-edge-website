import {env} from 'cloudflare:workers';
import {getDb} from '../db';
import {projects,admins} from '../db/schema';
import {and,eq,sql} from 'drizzle-orm';
import {isSameOriginRequest} from './security';
import {getChatGPTUser} from '../app/chatgpt-auth';
import {sampleProjects} from '../content/projects';
import {mergeManagedProjects} from '../content/access';
import {normalizeServiceId} from '../content/catalog/services';
import type {Project} from './types';
export async function listProjectCollections(all=false):Promise<{projects:Project[];managed:Project[]}>{let stored:Project[]=[];try{const rows=await getDb().select().from(projects);// المعرّفات القديمة (مثل accounting) تُعرض تحت خدمتها الحالية دون تعديل السجل المخزن.
stored=rows.map(r=>{const data=JSON.parse(r.data) as Project;return {...data,category:normalizeServiceId(data.category)??data.category,published:!!r.published,archived:!!r.archived};});}catch(e){if(all)throw e;}return {projects:mergeManagedProjects(sampleProjects,stored,all),managed:mergeManagedProjects([],stored,all)};}
export async function listProjects(all=false):Promise<Project[]>{return (await listProjectCollections(all)).projects;}
export async function isAdmin(){const user=await getChatGPTUser();if(!user)return false;const rows=await getDb().select().from(admins).where(eq(admins.slot,1));return rows[0]?.userId===user.userId;}
/** Initial enrollment is only available during the initial owner-private deployment. Disable bootstrap after enrolling. */
export async function enrollOwner(){const user=await getChatGPTUser();if(!user)return false;const rows=await getDb().select().from(admins);if(rows.length)return rows[0].userId===user.userId;const runtime=env as typeof env & {ALLOW_OWNER_BOOTSTRAP?:string};if(runtime.ALLOW_OWNER_BOOTSTRAP!=='true')return false;await getDb().insert(admins).values({slot:1,userId:user.userId}).onConflictDoNothing();return isAdmin();}
export const sameOrigin=isSameOriginRequest;
/** صورة مشروع تظهر للعامة فقط إذا استخدمها مشروع منشور غير مؤرشف. instr لا LIKE: حد نمط LIKE في D1 خمسون بايتًا والمفتاح أطول. */
export async function isPublicProjectMedia(name:string){const rows=await getDb().select({id:projects.id}).from(projects).where(and(eq(projects.published,1),eq(projects.archived,0),sql`instr(${projects.data}, ${'"/media/'+name+'"'}) > 0`)).limit(1);return rows.length>0;}
/** سجل أحداث الإدارة في سجلات الخادم: ماذا ومتى، دون أسرار أو بيانات عملاء. */
export function audit(event:string,detail:Record<string,string|number|boolean>){console.log(JSON.stringify({audit:event,...detail,at:new Date().toISOString()}));}
export const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});

