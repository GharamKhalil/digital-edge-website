import {env} from 'cloudflare:workers';
import {getDb} from '../db';
import {projects,admins} from '../db/schema';
import {eq} from 'drizzle-orm';
import {getChatGPTUser} from '../app/chatgpt-auth';
import {sampleProjects} from '../content/projects';
import type {Project} from './types';
export async function listProjects(all=false):Promise<Project[]>{let stored:Project[]=[];try{const rows=await getDb().select().from(projects);stored=rows.map(r=>({...JSON.parse(r.data),published:!!r.published,archived:!!r.archived}));}catch(e){if(all)throw e;}const map=new Map(sampleProjects.map(x=>[x.id,x]));stored.forEach(x=>map.set(x.id,x));return [...map.values()].filter(p=>all||p.published&&!p.archived).sort((a,b)=>(a.order??100)-(b.order??100));}
export async function isAdmin(){const user=await getChatGPTUser();if(!user)return false;const rows=await getDb().select().from(admins).where(eq(admins.slot,1));return rows[0]?.userId===user.userId;}
/** Initial enrollment is only available during the initial owner-private deployment. Disable bootstrap after enrolling. */
export async function enrollOwner(){const user=await getChatGPTUser();if(!user)return false;const rows=await getDb().select().from(admins);if(rows.length)return rows[0].userId===user.userId;const runtime=env as typeof env & {ALLOW_OWNER_BOOTSTRAP?:string};if(runtime.ALLOW_OWNER_BOOTSTRAP!=='true')return false;await getDb().insert(admins).values({slot:1,userId:user.userId}).onConflictDoNothing();return isAdmin();}
export function sameOrigin(req:Request){const origin=req.headers.get('origin');return !origin||origin===new URL(req.url).origin;}
export const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
export function safeUrl(value:string){if(!value)return true;if(value.startsWith('/assets/')||value.startsWith('/media/projects/'))return true;try{const u=new URL(value);return u.protocol==='https:';}catch{return false}}
