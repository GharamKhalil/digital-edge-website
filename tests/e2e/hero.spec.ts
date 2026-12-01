import {test,expect,type Page} from '@playwright/test';

// المرحلة 06: معايير قبول واجهة البداية.

const servicesAr=['نطوّر مواقع وتطبيقات ويب','نبني تطبيقات جوال','نطلق متاجر إلكترونية','نبني أنظمة ولوحات متابعة','نصمّم هويات وتجارب استخدام','نؤتمت العمل بالذكاء الاصطناعي','ندير التسويق ومنصات التواصل','نشغّل متاجرك على المنصات'];
const hero=(page:Page)=>page.locator('.home-hero');
/** ينتظر hydration: زر إيقاف النص الدوّار يظهر فقط بعد تشغيله في المتصفح. */
async function interactive(page:Page){await expect(hero(page).locator('.motion-rotating__toggle')).toBeVisible({timeout:20000})}

test('one heading, the plan message and two calls to action in both languages',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  for(const [lang,title,primary,secondary] of [['ar','نبني مستقبل أعمالك رقميًا.','ابدأ مشروعك','استكشف أعمالنا'],['en','We engineer your digital future.','Start a project','Explore our work']]){
    await page.goto('/?lang='+lang,{waitUntil:'domcontentloaded'});
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(hero(page).locator('h1')).toHaveText(title);
    const buttons=hero(page).locator('.hero-actions a');
    await expect(buttons).toHaveCount(2);
    await expect(buttons.nth(0)).toContainText(primary);
    await expect(buttons.nth(0)).toHaveAttribute('href',lang==='en'?'/project-builder?lang=en':'/project-builder');
    await expect(buttons.nth(1)).toContainText(secondary);
    await expect(buttons.nth(1)).toHaveAttribute('href',lang==='en'?'/work?lang=en':'/work');
    await expect(hero(page).locator('.hero-controls, .hero-dots, .hero-autoplay')).toHaveCount(0);
  }
});

test('message and main button are readable without JavaScript',async({browser})=>{
  const context=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});
  const page=await context.newPage();
  await page.goto('/?lang=ar',{waitUntil:'domcontentloaded'});
  await expect(hero(page).locator('h1')).toBeVisible();
  await expect(hero(page).locator('h1')).toBeInViewport();
  await expect(hero(page).locator('.hero-actions a').first()).toBeVisible();
  await expect(hero(page).locator('[data-rotating-item]').first()).toBeVisible();
  await context.close();
});

test('the eight services rotate in order in a fixed-size line, with a pause button',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/?lang=ar',{waitUntil:'domcontentloaded'});
  await interactive(page);
  const items=hero(page).locator('[data-rotating-item]');
  await expect(items).toHaveText(servicesAr);
  // يُقاس بعد انتهاء حركة الدخول: الدخول إزاحة transform فقط (لا تغيّر تخطيط)، لكنها تغيّر الصندوق المرئي أثناءها.
  await expect(hero(page)).toHaveAttribute('data-entered','',{timeout:20000});
  const line=hero(page).locator('.hero-services');
  const box=await line.boundingBox();
  const heroBox=await hero(page).boundingBox();
  // العبارة الظاهرة تتغير إلى الثانية ثم الثالثة دون تغير مقاس السطر أو ارتفاع الواجهة.
  const visible=()=>items.evaluateAll(nodes=>nodes.findIndex(node=>getComputedStyle(node).visibility!=='hidden'&&Number(getComputedStyle(node).opacity)>.5));
  await expect.poll(visible,{timeout:8000}).toBe(1);
  await expect.poll(visible,{timeout:8000}).toBe(2);
  expect(await line.boundingBox()).toEqual(box);
  expect((await hero(page).boundingBox())?.height).toBe(heroBox?.height);
  // اسم مقروء واحد للخدمات كلها، وزر إيقاف يعمل.
  await expect(hero(page).locator('.hero-services .ds-visually-hidden')).toContainText(servicesAr[7]);
  const toggle=hero(page).locator('.motion-rotating__toggle');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed','true');
  const stopped=await visible();
  await page.waitForTimeout(3500);
  expect(await visible()).toBe(stopped);
});

test('mobile shows heading, description and buttons before the scene, without overflow or a forced full-height screen',async({page})=>{
  for(const lang of ['ar','en']){
    await page.setViewportSize({width:390,height:844});
    await page.goto('/?lang='+lang,{waitUntil:'domcontentloaded'});
    const bottom=async(selector:string)=>(await hero(page).locator(selector).first().boundingBox())!;
    const h1=await bottom('h1'),description=await bottom('.hero-description'),actions=await bottom('.hero-actions'),scene=await bottom('.hero-scene');
    expect(h1.y).toBeLessThan(description.y);
    expect(description.y).toBeLessThan(actions.y);
    expect(actions.y+actions.height).toBeLessThanOrEqual(scene.y+1);
    // الزر الرئيسي ظاهر في الشاشة الأولى.
    expect(actions.y+actions.height).toBeLessThanOrEqual(844);
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
    expect(overflow,lang+' overflow').toBeLessThanOrEqual(1);
    // لا تفاصيل عائمة على الجوال، ولا تحويل بالمؤشر.
    await expect(hero(page).locator('.hero-detail').first()).toBeHidden();
  }
});

test('the scene is a labelled illustrative concept with an optimized main image',async({page})=>{
  // تحديث الواجهة (2026-11-29): مشهد استعراضي لكل خدمة من /assets/hero-showcases، مصنف صراحة كتصور لا مشروع عميل.
  // الحركة المخفّضة توقف تبديل الخدمات، فيبقى المشهد الأول (ذو الأولوية العالية) أثناء الفحص.
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/?lang=en',{waitUntil:'domcontentloaded'});
  const screen=hero(page).locator('.hero-screen img');
  await expect(screen).toHaveAttribute('width','1600');
  await expect(screen).toHaveAttribute('height','900');
  await expect(screen).toHaveAttribute('fetchpriority','high');
  await expect(screen).toHaveAttribute('src',/^\/assets\/hero-showcases\/[a-z-]+-main\.webp$/);
  await expect(hero(page).locator('.hero-scene-caption')).toContainText('Illustrative service concept');
  await expect.poll(()=>screen.evaluate(img=>(img as HTMLImageElement).complete&&(img as HTMLImageElement).naturalWidth>0)).toBe(true);
  await expect(hero(page).locator('.hero-detail img').first()).toHaveAttribute('loading','lazy');
});

test('the scene follows the pointer on desktop only and stays still with reduced motion',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/?lang=en',{waitUntil:'domcontentloaded'});
  await interactive(page);
  const scene=hero(page).locator('.hero-stage');
  const box=(await hero(page).boundingBox())!;
  await page.mouse.move(box.x+box.width*0.8,box.y+box.height*0.3);
  await page.mouse.move(box.x+box.width*0.9,box.y+box.height*0.2,{steps:6});
  await expect.poll(()=>scene.evaluate(el=>getComputedStyle(el).transform),{timeout:5000}).not.toBe('none');

  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/?lang=en',{waitUntil:'domcontentloaded'});
  await expect(hero(page).locator('[data-rotating-item]').first()).toBeVisible();
  await page.waitForTimeout(1500);
  await page.mouse.move(box.x+box.width*0.8,box.y+box.height*0.3);
  await page.mouse.move(box.x+box.width*0.9,box.y+box.height*0.2,{steps:6});
  await page.waitForTimeout(600);
  expect(await scene.evaluate(el=>getComputedStyle(el).transform)).toBe('none');
  await expect(hero(page).locator('.motion-rotating__toggle')).toHaveCount(0);
});

// الدخول من أول فتح (طلب المالكة): حالة بداية من CSS قبل JavaScript، ثم GSAP يستقر بها. الرسالة مقروءة والأزرار تعمل طوال ذلك.
const mainContent='.hero-title .hero-word, .hero-description, .hero-actions a';
const effectiveOpacity=()=>(nodes:Element[])=>Math.min(...nodes.map(node=>{let value=1;for(let element:Element|null=node;element;element=element.parentElement)value*=Number(getComputedStyle(element).opacity);return value}));

test('before scripts run, the entrance start state keeps the message readable and the buttons usable',async({page})=>{
  for(const width of [1440,390]){
    await page.setViewportSize({width,height:900});
    // يمنع تحميل ملفات JavaScript الخارجية، فتبقى حالة البداية كما يراها الزائر قبل hydration (السكربتات المضمنة تعمل).
    await page.route('**/*',route=>route.request().resourceType()==='script'?route.abort():route.continue());
    await page.goto('/?lang=ar',{waitUntil:'domcontentloaded'});
    await expect(page.locator('html')).toHaveAttribute('data-motion','ready');
    await expect(hero(page).locator('.hero-title .hero-word')).toHaveCount(4);
    await expect(hero(page).locator('.hero-title')).toHaveText('نبني مستقبل أعمالك رقميًا.');
    const opacity=await hero(page).locator(mainContent).evaluateAll(effectiveOpacity());
    expect(opacity,width+'px main content opacity').toBeGreaterThanOrEqual(0.6);
    const usable=await hero(page).locator('.hero-actions a').evaluateAll(links=>links.every(link=>{const box=link.getBoundingClientRect();const hit=document.elementFromPoint(box.left+box.width/2,box.top+box.height/2);return !!hit&&link.contains(hit)}));
    expect(usable,width+'px buttons reachable').toBe(true);
    await page.unrouteAll();
  }
});

test('the entrance plays on first load on desktop and mobile, then everything rests in place',async({page})=>{
  for(const [width,lang] of [[1440,'en'],[390,'ar']] as const){
    await page.setViewportSize({width,height:900});
    await page.goto('/?lang='+lang,{waitUntil:'domcontentloaded'});
    await expect(hero(page)).toHaveAttribute('data-entered','',{timeout:20000});
    const rest=await hero(page).locator(mainContent+', .hero-scene, .hero-backdrop').evaluateAll(nodes=>nodes.map(node=>({transform:getComputedStyle(node).transform,opacity:getComputedStyle(node).opacity,cls:node.className.toString()})));
    for(const item of rest){
      expect(['none','matrix(1, 0, 0, 1, 0, 0)'],width+' '+item.cls+' '+item.transform).toContain(item.transform);
      if(!item.cls.includes('hero-backdrop'))expect(item.opacity,width+' '+item.cls).toBe('1');
    }
  }
});

test('reduced motion skips the start state entirely',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.route('**/*',route=>route.request().resourceType()==='script'?route.abort():route.continue());
  await page.goto('/?lang=en',{waitUntil:'domcontentloaded'});
  await expect(page.locator('html')).not.toHaveAttribute('data-motion','ready');
  const state=await hero(page).locator(mainContent).evaluateAll(nodes=>nodes.map(node=>getComputedStyle(node).transform+' '+getComputedStyle(node).opacity));
  for(const value of state)expect(value).toBe('none 1');
});

for(const [width,lang] of [[1440,'ar'],[390,'en']] as const)test('no layout shift in the hero while the page loads and the line rotates, '+width+'px '+lang,async({page,browserName})=>{
  test.skip(browserName!=='chromium','Layout Instability API is Chromium-only');
  await page.setViewportSize({width,height:900});
  await page.addInitScript(()=>{(window as unknown as {__cls:number}).__cls=0;new PerformanceObserver(list=>{for(const entry of list.getEntries() as unknown as {value:number;hadRecentInput:boolean}[])if(!entry.hadRecentInput)(window as unknown as {__cls:number}).__cls+=entry.value}).observe({type:'layout-shift',buffered:true})});
  await page.goto('/?lang='+lang,{waitUntil:'load'});
  await interactive(page);
  await page.waitForTimeout(6500);
  expect(await page.evaluate(()=>(window as unknown as {__cls:number}).__cls)).toBeLessThan(0.02);
});

test('the entrance finishes on time even when frames are heavily delayed',async({page,browserName})=>{
  test.skip(browserName!=='chromium','one engine is enough for the timing guarantee');
  await page.setViewportSize({width:1440,height:900});
  // إجهاد منذ بداية الصفحة: كل إطار يحجب الخيط الرئيسي 700ms، فيخفف GSAP التأخر ويتباطأ الدخول.
  await page.addInitScript(()=>{const burn=()=>{const t=performance.now();while(performance.now()-t<700){}if(!document.querySelector('.home-hero[data-entered]'))requestAnimationFrame(burn)};requestAnimationFrame(burn)});
  await page.goto('/?lang=en',{waitUntil:'domcontentloaded'});
  await expect(hero(page).locator('.motion-rotating__toggle')).toBeAttached({timeout:60000});
  const start=Date.now();
  await expect(hero(page)).toHaveAttribute('data-entered','',{timeout:15000});
  expect(Date.now()-start,'entrance finish after hydration').toBeLessThan(5000);
});


// كل تبديل يجمع النص والصور والكابتشن من الحالة نفسها؛ لا يظهر نصان في الإطار نفسه.
for (const [lang, width] of [['ar', 390], ['en', 1440]] as const) {
  test('hero service and scene stay synchronized without overlapping text: '+lang, async ({page}) => {
    test.setTimeout(65000);
    await page.setViewportSize({width, height: 900});
    await page.goto('/?lang='+lang, {waitUntil: 'domcontentloaded'});
    await interactive(page);
    const ids = ['websites','mobile-apps','ecommerce','business-systems','design','automation-ai','social-media','store-operations'];
    for (const id of ids.slice(1)) {
      await expect(hero(page)).toHaveAttribute('data-active-service', id, {timeout: 9000});
      const current = await hero(page).evaluate(root => {
        const visible = [...root.querySelectorAll<HTMLElement>('[data-rotating-item]')].filter(node => getComputedStyle(node).visibility !== 'hidden' && Number(getComputedStyle(node).opacity) > 0);
        const figure = root.querySelector<HTMLElement>('.hero-scene');
        const image = figure?.querySelector<HTMLImageElement>('.hero-screen img');
        return {visible: visible.map(node => node.dataset.service), scene: figure?.dataset.service, src: image?.getAttribute('src'), caption: figure?.querySelector('.hero-scene-caption')?.textContent};
      });
      expect(current.visible).toEqual([id]);
      expect(current.scene).toBe(id);
      expect(current.src).toContain('/hero-showcases/'+id+'-main.webp');
      expect(current.caption).toBeTruthy();
    }
    await hero(page).locator('.motion-rotating__toggle').click();
    const stopped = await hero(page).getAttribute('data-active-service');
    await page.waitForTimeout(3500);
    await expect(hero(page)).toHaveAttribute('data-active-service', stopped!);
  });
}
