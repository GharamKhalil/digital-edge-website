// المصدر الوحيد لبيانات التواصل. اترك القيمة فارغة لإخفاء الوسيلة في اللوحة والفوتر.
// استخدم هاتفًا دوليًا مثل +رمز_الدولة...، وواتساب رقمًا دوليًا فقط أو رابط https://wa.me/...
// حسابات التواصل: الصق رابط الحساب الرسمي الكامل بـ https، لا رابط الصفحة الرئيسية للمنصة.
const companyPhone = '+966 57 845 0649';
const companyPhoneDigits = companyPhone.replace(/\D/g, '');
export const contact = {
  email: 'digitaledge.sa2026@gmail.com',
  phone: companyPhone, // يُشتق منه رابطا الاتصال وواتساب أدناه.
  phoneHref: 'tel:+' + companyPhoneDigits,
  whatsapp: 'https://wa.me/' + companyPhoneDigits,
  registration: '', // السجل التجاري الموثق فقط؛ الفراغ يخفي الحقل.
  vat: '', // الرقم الضريبي الموثق فقط؛ لا تستخدم رقمًا تجريبيًا.
  qrAsset: '', // مسار أصل فعلي داخل public، مثال الصيغة /assets/اسم-الملف.
  qrVerified: false, // فعّله فقط بعد التحقق من ارتباط QR ببيانات الشركة أعلاه.
  address: {ar: '', en: '', mapUrl: ''}, // عنوان فعلي موثق؛ رابط خريطة https اختياري.
  social: {instagram: '', tiktok: '', snapchat: '', x: '', linkedin: '', facebook: ''},
};
export type SocialChannel = keyof typeof contact.social;
export type ContactChannel = SocialChannel | 'whatsapp' | 'phone' | 'email';
export const channelLabels: Record<ContactChannel, readonly [string,string]> = {
  whatsapp:['واتساب','WhatsApp'],phone:['اتصال ','call'],email:['البريد ','Email'],
  instagram:['إنستغرام','Instagram'],tiktok:['تيك توك','TikTok'],snapchat:['سناب شات','Snapchat'],
  x:['إكس','X'],linkedin:['لينكدإن','LinkedIn'],facebook:['فيسبوك','Facebook'],
};
const socialHosts:Record<SocialChannel,string[]>={instagram:['instagram.com'],tiktok:['tiktok.com'],snapchat:['snapchat.com'],x:['x.com','twitter.com'],linkedin:['linkedin.com'],facebook:['facebook.com','fb.com']};
export function httpsUrl(value:string,hosts?:string[]){
  try{const url=new URL(value.trim());return url.protocol==='https:'&&!url.username&&!url.password&&(!hosts||hosts.some(host=>url.hostname===host||url.hostname.endsWith('.'+host)))?url.href:''}catch{return ''}
}
export function contactHref(channel:ContactChannel,value:string){
  const text=value.trim();if(!text)return '';
  if(channel==='email')return /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(text)&&!/[?&#]/.test(text)?'mailto:'+text:'';
  if(channel==='phone'||channel==='whatsapp'){
    const number=channel==='whatsapp'&&text.startsWith('https:')?httpsUrl(text,['wa.me']):'';
    if(number){const path=new URL(number).pathname.slice(1);return /^\d{7,15}$/.test(path)?number:''}
    if(!/^\+?[\d\s().-]+$/.test(text))return '';
    const digits=text.replace(/\D/g,'');if(!/^[1-9]\d{6,14}$/.test(digits))return '';
    return channel==='phone'?'tel:+'+digits:'https://wa.me/'+digits;
  }
  return httpsUrl(text,socialHosts[channel]);
}
type ContactData=Pick<typeof contact,'email'|'phone'|'whatsapp'|'social'> & {phoneHref?:string};
export function contactLinks(data:ContactData=contact){
  return (['whatsapp','phone','email',...Object.keys(data.social)] as ContactChannel[]).flatMap(id=>{
    const value=id==='whatsapp'||id==='phone'||id==='email'?data[id]:data.social[id];
    const href=id==='phone'&&data.phoneHref?contactHref('phone',data.phoneHref.replace(/^tel:/,'')):contactHref(id,value);
    return value.trim()&&href?[{id,href,label:channelLabels[id],value,external:!['phone','email'].includes(id)}]:[];
  });
}
export function registrationQr(data=contact){
  return data.qrVerified&&(data.registration||data.vat)&&/^\/assets\/[\w./-]+\.(png|webp|svg|jpg)$/i.test(data.qrAsset)&&!data.qrAsset.includes('..')?data.qrAsset:'';
}
