import {Site} from '../../components/site';
import {Industries} from '../../features/industries/Industries';

export const metadata = {
  title: 'القطاعات التي نخدمها',
  description: 'حلول رقمية للمصانع والمتاجر والشركات والمنشآت الخدمية، مرتبطة بخدمات ديجيتال إيدج.',
};

export default function Page() {
  return <Site><Industries /></Site>;
}
