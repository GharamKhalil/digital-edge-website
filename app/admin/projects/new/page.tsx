import {Site} from '../../../../components/site';
import {privatePageMetadata} from '../../../../lib/page-metadata';
import {Admin} from '../../../../features/admin/Admin';
import {isAdmin} from '../../../../lib/server';
import {getChatGPTUser} from '../../../../app/chatgpt-auth';
export const dynamic='force-dynamic';
export const generateMetadata=privatePageMetadata('admin.meta.siteAdmin');
export default async function Page(){return <Site><Admin authorized={await isAdmin()} authenticated={!!await getChatGPTUser()} mode="editor"/></Site>}