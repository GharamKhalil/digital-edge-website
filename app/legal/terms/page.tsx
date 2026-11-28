import {Site} from '../../../components/site';
import Legal from '../../../features/legal/Legal';
export const metadata = {title: 'الشروط والأحكام', description: 'شروط استخدام موقع ديجيتال إيدج (مسودة قيد المراجعة).', robots: {index: false, follow: true}};
export default function Page(){return <Site><Legal slug="terms"/></Site>}