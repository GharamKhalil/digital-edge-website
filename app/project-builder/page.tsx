import {Site} from '../../components/site';
import { Contact } from '../../features/contact/Contact';
export const metadata={title:'تصوّر مشروعك',description:'اطلب مشروعك على خطوات: الخدمة، الاحتياج، النطاق الاختياري، بيانات التواصل، ثم المراجعة والإرسال.'};
export default function Page(){return <Site><Contact builder/></Site>}
