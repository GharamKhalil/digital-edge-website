// اللغة في الرابط أولًا؛ نستعيد التفضيل برابط جديد قبل إظهار الصفحة.
export const LANGUAGE_STORAGE_KEY='digital-edge-language';
export const languageInitScript='('+function(){
  const url=new URL(location.href);
  const requested=url.searchParams.get('lang');
  let saved:string|null=null;
  try{saved=localStorage.getItem('digital-edge-language')}catch{}
  const lang=requested==='ar'||requested==='en'?requested:saved==='en'?'en':'ar';
  document.documentElement.lang=lang;
  document.documentElement.dir=lang==='ar'?'rtl':'ltr';
  if(requested!=='ar'&&requested!=='en'&&lang==='en'){
    document.documentElement.dataset.localePending='true';
    url.searchParams.set('lang','en');
    location.replace(url.toString());
  }else if(requested==='ar'||requested==='en'){
    try{localStorage.setItem('digital-edge-language',lang)}catch{}
  }
}.toString()+')();';
