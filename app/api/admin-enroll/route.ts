import {enrollOwner,json,sameOrigin} from '../../../lib/server';
import {languageFromRequest} from '../../../shared/site/language';
import {translate} from '../../../shared/site/messages';
export const dynamic='force-dynamic';
export async function POST(req:Request){if(!sameOrigin(req))return json({error:'Forbidden'},403);return await enrollOwner()?json({ok:true}):json({error:translate(languageFromRequest(req),'admin.errors.enrollUnavailable')},403)}
