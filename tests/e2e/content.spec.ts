import {test,expect,type Page} from '@playwright/test';

// المرحلة 10: المحتوى والترجمة وSEO — البيانات الوصفية بلغة الصفحة، canonical وhreflang، عنوان H1 واحد، نص بديل بلغة الصفحة،
// نطاق الخدمة، وخريطة الموقع باللغتين. في خادم التطوير عنوان الموقع http://localhost:5173 (config/site.ts).
const SITE='http://localhost:5173';
const ARABIC=/[؀-ۿ]/;
const head=async(page:Page)=>({
  title:await page.title(),
  description:await page.locator('meta[name="description"]').getAttribute('content'),
  canonical:await page.locator('link[rel="canonical"]').getAttribute('href'),
  alternates:Object.fromEntries(await page.locator('link[rel="alternate"][hreflang]').evaluateAll(links=>links.map(link=>[link.getAttribute('hreflang'),link.getAttribute('href')]))),
  locale:await page.locator('meta[property="og:locale"]').getAttribute('content'),
  image:await page.locator('meta[property="og:image"]').first().getAttribute('content'),
});

test('metadata follows the page language, with canonical, hreflang and Open Graph',async({page})=>{
  await page.goto('/work?lang=en',{waitUntil:'domcontentloaded'});
  const en=await head(page);
  expect(en.title).toBe('Our work | DIGITAL EDGE');
  expect(en.description).not.toMatch(ARABIC);
  expect(en.canonical).toBe(SITE+'/work?lang=en');
  expect(en.alternates).toEqual({ar:SITE+'/work',en:SITE+'/work?lang=en','x-default':SITE+'/work'});
  expect(en.locale).toBe('en_US');
  expect(en.image).toBe(SITE+'/assets/digital-edge-logo-horizontal.webp');

  await page.goto('/work?lang=ar',{waitUntil:'domcontentloaded'});
  const ar=await head(page);
  expect(ar.title).toBe('أعمالنا | DIGITAL EDGE');
  expect(ar.description).toMatch(ARABIC);
  expect(ar.canonical).toBe(SITE+'/work');
  expect(ar.locale).toBe('ar_SA');

  await page.goto('/services/websites?lang=en',{waitUntil:'domcontentloaded'});
  const service=await head(page);
  expect(service.title).toBe('Web Development | DIGITAL EDGE');
  expect(service.image).toBe(SITE+'/assets/web.webp');

  await page.goto('/?lang=en',{waitUntil:'domcontentloaded'});
  expect(await page.title()).toBe('DIGITAL EDGE | Digital solutions that work with your business');
});

const publicPages=['/','/about','/services','/services/business-systems','/industries','/industries/factories','/work','/work/concepts/smile-clinic','/demos','/faq','/contact','/project-builder','/insights','/process','/solutions','/solutions/finance','/legal/privacy'];

// يفحص HTML الخادم نفسه، وهو ما تقرؤه محركات البحث: H1 واحد، والعنوان والوصف بلغة الصفحة.
// (كان يفتح 34 صفحة متتالية في متصفح واحد على خادم التطوير، فاستنفد موارد Chromium ‏ERR_INSUFFICIENT_RESOURCES
// وأفشل الاختبار التالي في المتصفح نفسه؛ التفاصيل في PHASE-10-REPORT.)
const decode=(text:string)=>text.replace(/&amp;/g,'&').replace(/&#x27;|&#39;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>');
test('every public page serves one H1, and a title and description in its own language',async({request})=>{
  for(const path of publicPages)for(const lang of ['ar','en'] as const){
    const response=await request.get(path+'?lang='+lang);
    expect(response.status(),path+' '+lang).toBe(200);
    const html=await response.text();
    expect((html.match(/<h1[\s>]/g)??[]).length,path+' '+lang+' H1').toBe(1);
    const title=decode(html.match(/<title>([^<]*)<\/title>/)?.[1]??'');
    const description=decode(html.match(/<meta name="description" content="([^"]*)"/)?.[1]??'');
    expect(title.length,path+' '+lang+' title').toBeGreaterThan(3);
    if(lang==='en'){expect(title,path).not.toMatch(ARABIC);expect(description,path).not.toMatch(ARABIC)}
    else expect(description,path).toMatch(ARABIC);
    expect(description.length,path+' '+lang+' description').toBeGreaterThan(20);
  }
});

test('English pages carry no Arabic in alt text, placeholders or accessible labels',async({context})=>{
  test.setTimeout(300000);
  for(const path of publicPages){
    // تبويب جديد لكل صفحة يُغلق بعدها، فلا تتراكم طلبات خادم التطوير في تبويب واحد (ERR_INSUFFICIENT_RESOURCES).
    const page=await context.newPage();
    await page.goto(path+'?lang=en',{waitUntil:'domcontentloaded'});
    await expect(page.locator('html')).toHaveAttribute('lang','en');
    // يُستثنى: زر تبديل اللغة (يُسمّى بلغة الوجهة عمدًا)، والشعار الرسمي (نصه البديل ينقل الاسمين المكتوبين في الصورة نفسها).
    const arabic=await page.locator('[alt],[placeholder],[aria-label],[title]').evaluateAll((nodes,source)=>{const pattern=new RegExp(source);return nodes.filter(node=>!node.closest('.me-language')&&!node.matches('img.identity-mark')).flatMap(node=>['alt','placeholder','aria-label','title'].map(name=>node.getAttribute(name)??'').filter(value=>pattern.test(value)).map(value=>node.tagName+': '+value))},ARABIC.source);
    expect(arabic,path).toEqual([]);
    await page.close();
  }
});

test('a service page shows what is delivered, what is agreed first, and where it is used',async({page,request})=>{
  await page.goto('/services/ecommerce?lang=en',{waitUntil:'domcontentloaded'});
  const scope=page.locator('.pf-scope');
  await expect(scope.locator('h2')).toHaveText('Service scope');
  await expect(scope.locator('.pf-deliverables li')).toHaveCount(3);
  await expect(scope.locator('.pf-agreed li')).toHaveCount(3);
  const sectors=await scope.locator('.pf-used-in a').evaluateAll(links=>links.map(link=>link.getAttribute('href')!));
  expect(sectors).toEqual(['/industries/stores?lang=en','/industries/factories?lang=en','/industries/companies?lang=en']);
  for(const href of sectors)expect((await request.get(href)).status(),href).toBe(200);
  await page.goto('/services/ecommerce?lang=ar',{waitUntil:'domcontentloaded'});
  await expect(page.locator('.pf-scope h2')).toHaveText('نطاق الخدمة');
});

test('the sitemap lists each page with its Arabic and English links',async({request})=>{
  const xml=await (await request.get('/sitemap.xml')).text();
  expect(xml).toContain('xmlns:xhtml="http://www.w3.org/1999/xhtml"');
  expect(xml).toContain('<loc>'+SITE+'/services/websites</loc><xhtml:link rel="alternate" hreflang="ar" href="'+SITE+'/services/websites"/><xhtml:link rel="alternate" hreflang="en" href="'+SITE+'/services/websites?lang=en"/>');
  expect(xml).not.toContain('/legal/');
  expect(xml).not.toContain('/admin');
});
