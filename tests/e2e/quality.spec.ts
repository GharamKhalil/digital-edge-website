import {test,expect,type Page} from '@playwright/test';

// المرحلة 12: مصفوفة الشاشات، فحوص وصول آلية محدودة (ليست إثبات امتثال WCAG)، وترويسات الأمان.
const widths=[360,390,430,768,1024,1440,1920];
const pages=['/','/services','/services/design','/industries/stores','/work','/work/concepts/jamalak-factory','/faq','/contact','/project-builder'];

for(const lang of ['ar','en'] as const){
  test(`core pages fit the seven screen widths (${lang})`,async({context})=>{
    test.setTimeout(300000);
    for(const path of pages){
      // تبويب لكل صفحة حتى لا تتراكم طلبات خادم التطوير.
      const page=await context.newPage();
      await page.setViewportSize({width:widths[0],height:850});
      await page.goto(path+'?lang='+lang,{waitUntil:'load'});
      for(const width of widths){
        await page.setViewportSize({width,height:850});
        await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth),{message:path+' at '+width,timeout:5000}).toBeLessThanOrEqual(1);
      }
      await page.close();
    }
  });
}

/** مشاكل يمكن اكتشافها آليًا: عنصر تحكم أو رابط بلا اسم، صورة بلا alt، معرّف مكرر، أكثر من main أو H1. */
async function problems(page:Page){
  return page.evaluate(()=>{
    const found:string[]=[];
    const visible=(node:Element)=>!!(node as HTMLElement).offsetParent&&!node.closest('[aria-hidden="true"],[inert]');
    const text=(node:Element|null)=>(node?.textContent??'').trim();
    const name=(node:Element)=>(node.getAttribute('aria-label')??'').trim()
      ||(node.getAttribute('aria-labelledby')??'').split(/\s+/).map(id=>text(document.getElementById(id))).join('').trim()
      ||[...((node as HTMLInputElement).labels??[])].map(text).join('')
      ||(node.matches('input,select,textarea')?'':text(node)||[...node.querySelectorAll('img[alt]')].map(img=>img.getAttribute('alt')).join('').trim())
      ||(node.getAttribute('title')??'').trim();
    for(const node of document.querySelectorAll('input:not([type=hidden]),select,textarea,button,a[href]'))if(visible(node)&&!name(node))found.push('no name: '+node.outerHTML.slice(0,90));
    for(const image of document.querySelectorAll('img'))if(!image.hasAttribute('alt'))found.push('no alt: '+image.getAttribute('src'));
    const ids=[...document.querySelectorAll('[id]')].map(node=>node.id);
    for(const id of new Set(ids.filter((id,index)=>ids.indexOf(id)!==index)))found.push('duplicate id: '+id);
    if(document.querySelectorAll('main').length!==1)found.push('main count');
    if(document.querySelectorAll('h1').length!==1)found.push('h1 count');
    return found;
  });
}

test('core pages have named controls, image alternatives, unique ids, one main and one heading',async({context})=>{
  test.setTimeout(300000);
  for(const path of pages)for(const lang of ['ar','en']){
    const page=await context.newPage();
    await page.goto(path+'?lang='+lang,{waitUntil:'load'});
    expect(await problems(page),path+' '+lang).toEqual([]);
    await page.close();
  }
});

test('the skip link is the first tab stop and moves to the content',async({page,browserName})=>{
  await page.goto('/faq?lang=en',{waitUntil:'load'});
  const skip=page.locator('a[href="#main"]').first();
  // أول ضغطة من بداية المستند دون نقر (النقر يغيّر نقطة بدء التنقل). WebKit، كإعداد Safari الافتراضي، يتخطى الروابط
  // بمفتاح Tab (تحقق: ينتقل بين الأزرار فقط)، فيُركَّز الرابط مباشرة ويُختبر ظهوره وعمله.
  if(browserName==='webkit')await skip.focus();else await page.keyboard.press('Tab');
  await expect(skip).toBeFocused();
  await expect(skip).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#main$/);
});

test('responses carry security headers, and forged identity headers do not open the admin API',async({request})=>{
  const page=await request.get('/work?lang=en');
  expect(page.headers()['x-content-type-options']).toBe('nosniff');
  expect(page.headers()['referrer-policy']).toBe('strict-origin-when-cross-origin');
  expect(page.headers()['content-security-policy']).toContain("object-src 'none'");
  expect(page.headers()['content-security-policy']).not.toContain('frame-ancestors');
  const admin=await request.get('/admin');
  expect(admin.headers()['content-security-policy']).toContain("frame-ancestors 'self'");
  const forged=await request.get('/api/projects?all=1',{headers:{'oai-authenticated-user-id':'local_seedy','oai-authenticated-user-email':'seedy@sites.test'}});
  expect(forged.status()).toBe(403);
});
