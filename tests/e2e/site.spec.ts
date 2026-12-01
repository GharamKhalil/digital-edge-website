import {test,expect,type Page} from '@playwright/test';
import {mkdir} from 'node:fs/promises';

const widths=[360,390,430,768,1024,1440,1920];
async function waitForInteractive(page:Page){
  await expect(async()=>{
    const root=page.locator('html'),before=await root.getAttribute('data-theme');
    await page.locator('.theme-toggle').click();
    await expect(root).not.toHaveAttribute('data-theme',before??'',{timeout:1500});
  }).toPass({timeout:20000});
}
test('home at seven viewport widths',async({page,browserName})=>{
    test.setTimeout(240000);
    const errors:string[]=[];
    const failedRequests:string[]=[];
    page.on('pageerror',error=>errors.push(error.message));
    page.on('requestfailed',request=>{if(request.url().startsWith('http://127.0.0.1:5173/')&&!request.failure()?.errorText.includes('ABORTED'))failedRequests.push(request.url())});
    const response=await page.goto('/?lang=ar',{waitUntil:'domcontentloaded'});
    expect(response?.status()).toBe(200);
    const initialTheme=await page.locator('html').getAttribute('data-theme');
    await waitForInteractive(page);
    if(await page.locator('html').getAttribute('data-theme')!==initialTheme)await page.locator('.theme-toggle').click();
    await expect(page.locator('html')).toHaveAttribute('dir','rtl');
    await expect(page.locator('.pf-showcase')).toBeVisible();
    await expect(page.locator('.pf-showcase-card')).toHaveCount(3);
    const height=await page.evaluate(()=>document.documentElement.scrollHeight);
    for(let y=0;y<height;y+=700){await page.evaluate(position=>window.scrollTo({top:position,behavior:'instant'}),y);await page.waitForTimeout(80)}
    await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
    await mkdir('reports/phase01',{recursive:true});
    for(const width of widths){
      await page.setViewportSize({width,height:900});
      const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
      expect(overflow,`horizontal overflow at ${width}px`).toBeLessThanOrEqual(1);
      await page.screenshot({path:`reports/phase01/${browserName}-${width}.png`,fullPage:true,animations:'disabled'});
    }
    expect(errors).toEqual([]);
    expect(failedRequests).toEqual([]);
});

// المرحلة 02: لكل خدمة حتى 3 أعمال منشورة فعلًا؛ الخدمات دون أعمال تعرض حالة فارغة بدل بطاقات مختلقة.
async function expectFilledStage(page:Page){
  await expect(async()=>{const n=await page.locator('.pf-showcase-card').count();expect(n).toBeGreaterThan(0);expect(n).toBeLessThanOrEqual(3)}).toPass({timeout:10000});
}

test('desktop live gallery switches its project links on hover and keyboard focus',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/?lang=en',{waitUntil:'domcontentloaded'});
  const list=page.locator('.pf-showcase-list li');
  await list.nth(0).evaluate(el=>window.scrollTo({top:el.getBoundingClientRect().top+window.scrollY-300,behavior:'instant'}));
  await list.nth(0).hover();
  const first=await page.locator('.pf-showcase-card').first().getAttribute('href');
  await list.nth(2).evaluate(el=>window.scrollTo({top:el.getBoundingClientRect().top+window.scrollY-350,behavior:'instant'}));
  await expect(async()=>{await list.nth(1).hover();await list.nth(2).hover();await expect(list.nth(2)).toHaveClass(/active/,{timeout:1500})}).toPass({timeout:20000});
  await expectFilledStage(page);
  await expect(page.locator('.pf-showcase-card').first()).not.toHaveAttribute('href',first!);
  await list.nth(3).locator('a').focus();
  await expect(list.nth(3)).toHaveClass(/active/);
});

test('mobile gallery changes the preview on touch selection',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/?lang=ar',{waitUntil:'domcontentloaded'});
  const items=page.locator('.pf-showcase-list li');
  await items.nth(2).scrollIntoViewIfNeeded();
  await expect(async()=>{await items.nth(0).evaluate(el=>el.dispatchEvent(new Event('touchstart',{bubbles:true})));await expect(items.nth(0)).toHaveClass(/active/,{timeout:1500})}).toPass({timeout:20000});
  const initial=await page.locator('.pf-showcase-card').first().getAttribute('href');
  await expect(async()=>{await items.nth(2).evaluate(el=>el.dispatchEvent(new Event('touchstart',{bubbles:true})));await expect(items.nth(2)).toHaveClass(/active/,{timeout:1500})}).toPass({timeout:20000});
  await expectFilledStage(page);
  await expect(page.locator('.pf-showcase-card').first()).not.toHaveAttribute('href',initial!);
});

test('every one of the eight services shows its published work or an empty state, never both or neither',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/?lang=en',{waitUntil:'domcontentloaded'});
  const list=page.locator('.pf-showcase-list li');
  await expect(list).toHaveCount(8);
  for(let i=0;i<8;i++){
    await expect(async()=>{await list.nth(i).evaluate(el=>window.scrollTo({top:el.getBoundingClientRect().top+window.scrollY-innerHeight/2+el.clientHeight/2,behavior:'instant'}));await list.nth(i).hover();await expect(list.nth(i)).toHaveClass(/active/,{timeout:1500})}).toPass({timeout:20000});
    const cards=await page.locator('.pf-showcase-card').count(),empty=await page.locator('.pf-showcase-empty').count();
    expect(cards<=3,`service ${i+1} shows ${cards} cards`).toBe(true);
    expect(cards>0!==(empty===1),`service ${i+1}: ${cards} cards, ${empty} empty states`).toBe(true);
    const links=await page.locator('.pf-showcase-card').evaluateAll(nodes=>nodes.map(node=>node.getAttribute('href')));
    expect(new Set(links).size).toBe(links.length);
  }
  await expect(page.getByText(/33 INTERACTIVE|11 SERVICES/)).toHaveCount(0);
});

test('navigation, themes, language, forms and protected APIs',async({page,request})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/?lang=ar',{waitUntil:'domcontentloaded'});
  await expect(async()=>{if(!await page.locator('.me-mobile-nav').isVisible())await page.locator('.me-menu-toggle').click();await expect(page.locator('.me-mobile-nav')).toBeVisible({timeout:1500})}).toPass({timeout:15000});
  await page.locator('.me-mobile-nav .menu-expand[data-menu=services]').click();
  await expect(page.locator('#mobile-services-list')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.locator('.theme-toggle').click();
  const theme=await page.locator('html').getAttribute('data-theme');
  expect(['light','dark']).toContain(theme);
  await page.locator('.me-language').click();
  await expect(page.locator('html')).toHaveAttribute('dir','ltr');
  for(const route of ['/services','/services/websites','/industries','/work','/work/concepts/smile-clinic','/work/samples/commerce-studio','/faq','/contact','/project-builder','/admin/login']){
    const response=await page.goto(route+'?lang=en',{waitUntil:'domcontentloaded'});
    expect(response?.status(),route).toBe(200);
    await expect(page.locator('main')).toBeVisible();
  }
  expect((await request.get('/api/projects?all=1')).status()).toBe(403);
  expect((await request.get('/api/inquiries')).status()).toBe(403);
  expect((await request.get('/api/projects?all=1',{headers:{'oai-authenticated-user-id':'forged','oai-authenticated-user-email':'forged@example.test'}})).status()).toBe(403);
  expect((await page.goto('/work/this-project-does-not-exist'))?.status()).toBe(404);
});

test('desktop services menu opens and closes with Escape',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/?lang=en',{waitUntil:'domcontentloaded'});
  await waitForInteractive(page);
  await page.locator('.me-desktop-nav .menu-expand[data-menu=services]').click();
  await expect(page.locator('#desktop-services-menu')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#desktop-services-menu')).toBeHidden();
});

test('reduced motion disables gallery animations',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/',{waitUntil:'domcontentloaded'});
  const animation=await page.locator('.pf-showcase-card').first().evaluate(el=>getComputedStyle(el).animationName);
  expect(animation).toBe('none');
});

test('FAQ and inquiry validation work without sending customer data',async({page})=>{
  await page.goto('/faq?lang=en',{waitUntil:'domcontentloaded'});
  // A click before hydration can be undone when React takes over the accordion state; wait as the contact step does.
  await waitForInteractive(page);
  const details=page.locator('.faq-page details').first();
  await details.locator('summary').click();
  await expect(details).toHaveAttribute('open','');
  await page.goto('/contact?lang=en',{waitUntil:'domcontentloaded'});
  await waitForInteractive(page);
  await page.locator('.inquiry-form button[type=submit]').click();
  await expect(page.locator('.inquiry-form [role=alert]')).toBeVisible();
  await page.goto('/project-builder?lang=en',{waitUntil:'domcontentloaded'});
  await waitForInteractive(page);
  await page.locator('.inquiry-form button[type=submit]').click();
  // «الخطوة التالية» دون اختيار خدمة: رسالة خطأ تحت الحقل نفسه، والحقل معلَّم بأنه غير صالح ويأخذ التركيز.
  const service=page.locator('.inquiry-form [data-field="service"]');
  await expect(service).toHaveAttribute('aria-invalid','true');
  await expect(service).toBeFocused();
  await expect(page.locator('.inquiry-form .field-error')).toContainText('Choose a service');
});

test('assistant responds from local knowledge',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/legal/privacy?lang=en',{waitUntil:'domcontentloaded'});
  await waitForInteractive(page);
  const launcher=page.locator('.assistant-launcher:not([inert]) .assistant-robot');
  const height=await page.evaluate(()=>document.documentElement.scrollHeight);
  for(let y=0;y<height&&!await launcher.isVisible();y+=250){
    await page.evaluate(position=>window.scrollTo({top:position,behavior:'instant'}),y);
    await page.waitForTimeout(80);
  }
  await expect(launcher).toBeVisible();
  await launcher.click();
  await expect(page.locator('.assistant-dialog')).toBeVisible();
  await expect(async()=>{
    await page.locator('#assistant-input').fill('Tell me about websites');
    await expect(page.locator('.assistant-compose button[type=submit]')).toBeEnabled({timeout:2000});
  }).toPass({timeout:20000});
  await page.locator('.assistant-compose button[type=submit]').click();
  await expect(page.locator('.assistant-log .assistant-message').last()).toContainText('website',{ignoreCase:true});
  await page.getByRole('button',{name:'Close chat'}).click();
  await expect(page.locator('.assistant-dialog')).not.toBeVisible();
});

test('English pages hydrate without console errors',async({page})=>{
  const errors:string[]=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{if(message.type()==='error')errors.push(message.text())});
  // كل صفحة خطوة باسمها، فيحدد تقرير الفشل والـ trace الصفحة المتسببة بدقة.
  for(const route of ['/?lang=en','/services/websites?lang=en','/work?lang=en','/faq?lang=en','/contact?lang=en','/project-builder?lang=en']){
    await test.step('hydrate '+route,async()=>{
      await page.goto(route,{waitUntil:'domcontentloaded'});
      await waitForInteractive(page);
    });
  }
  expect(errors).toEqual([]);
});
