// صور الشرائح ونصوصها من الخدمات الفعلية؛ عدّلي التوقيت هنا بالمللي ثانية.
import {services} from '../../../content/services';
export const HERO_INTERVAL_MS=10000;
export const HERO_TRANSITION_MS=450;
// النص العام وروابط الأزرار ثابتة؛ يتبدّل اسم الخدمة وصورتها فقط.
export const heroCopy={title:['نحوّل أفكارك إلى تجارب رقمية','We turn your ideas into digital experiences'],description:['مواقع وتطبيقات ومتاجر وأنظمة، بتصميم واضح وأتمتة تربط خطوات عملك. نبدأ باحتياجك ونبني معك الخطوة التالية.','Websites, apps, stores and systems, with clear design and automation that connects your work. We start with your needs and shape the next step together.']} as const;
export const heroSlides=['websites','mobile-apps','ecommerce','business-systems','design','automation-ai'].map(slug=>services.find(service=>service.slug===slug)!);
export function slideIndex(index:number,delta:number,count:number){return (index+delta%count+count)%count}
export function canAutoplay(state:{paused:boolean;hovered:boolean;focused:boolean;hidden:boolean;reduced:boolean}){
  return !Object.values(state).some(Boolean);
}
