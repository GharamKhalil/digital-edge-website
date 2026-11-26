import {Suspense} from 'react';
import {Site} from '../../../../components/site';
import {Admin} from '../../../../features/admin/Admin';
import {isAdmin} from '../../../../lib/server';
import {getChatGPTUser} from '../../../../app/chatgpt-auth';
export const dynamic='force-dynamic';
export const metadata={title:'إدارة الموقع',robots:{index:false,follow:false}};
export default async function Page(){return <Suspense><Site><Admin authorized={await isAdmin()} authenticated={!!await getChatGPTUser()} mode="editor"/></Site></Suspense>}