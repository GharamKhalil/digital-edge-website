import {Site} from '../../../components/site';
import Legal from '../../../features/legal/Legal';
export const metadata = {title: 'سياسة الخصوصية', description: 'كيف نتعامل مع البيانات المرسلة عبر نماذج الموقع (مسودة قيد المراجعة).', robots: {index: false, follow: true}};
export default function Page(){return <Site><Legal slug="privacy"/></Site>}