import {enrollOwner,json,sameOrigin} from '../../../lib/server';
export const dynamic='force-dynamic';
export async function POST(req:Request){if(!sameOrigin(req))return json({error:'Forbidden'},403);return await enrollOwner()?json({ok:true}):json({error:'التسجيل غير متاح لهذا الحساب.'},403)}
