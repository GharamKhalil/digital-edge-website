import {test,expect,type Page} from '@playwright/test';

// المرحلة 05: معايير قبول الشريط العلوي والقوائم (الفأرة ولوحة المفاتيح واللمس، الجوال، اللغة والوضع، التمرير).

const expand=(page:Page,scope:'desktop'|'mobile',menu:string)=>page.locator(`.me-${scope==='desktop'?'desktop':'mobile'}-nav .menu-expand[data-menu=${menu}]`);
/** ينتظر hydration بفتح قائمة الخدمات حتى تستجيب، ثم يغلقها. */
async function desktopReady(page:Page){
  await expect(async()=>{
    await expand(page,'desktop','services').click();
    await expect(page.locator('#desktop-services-menu')).toBeVisible({timeout:1500});
  }).toPass({timeout:20000});
  await page.keyboard.press('Escape');
  await expect(page.locator('#desktop-services-menu')).toBeHidden();
}
/** نقرة فأرة فعلية على موضع العنصر. locator.click() يستدعي scrollIntoViewIfNeeded أولًا، وفي Chromium يحرّك ذلك
 * الصفحة عند استهدافه عنصرًا داخل هيدر sticky (قيس: من 900 إلى 471 دون أي نقرة)، وهذا لا يحدث للمستخدم. */
async function tap(page:Page,selector:string){
  const box=await page.locator(selector).boundingBox();
  expect(box,selector).not.toBeNull();
  await page.mouse.click(box!.x+box!.width/2,box!.y+box!.height/2);
}
async function openMobile(page:Page){
  await expect(async()=>{
    if(!await page.locator('.me-mobile-nav').isVisible())await page.locator('.me-menu-toggle').click();
    await expect(page.locator('.me-mobile-nav')).toBeVisible({timeout:1500});
  }).toPass({timeout:20000});
}

test('desktop menus: services from the registry, one open at a time, Escape and outside click close',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/?lang=en',{waitUntil:'domcontentloaded'});
  await desktopReady(page);
  const nav=page.locator('.me-desktop-nav');
  // ستة عناصر رئيسية، والتواصل خارج الصف (زر التواصل وابدأ مشروعك).
  await expect(nav.locator('.me-nav-link')).toHaveText(['Home','About us','Services','Industries','Our work','FAQ']);
  await expect(page.locator('.me-project')).toBeVisible();

  const services=expand(page,'desktop','services');
  await services.click();
  const panel=page.locator('#desktop-services-menu');
  await expect(panel).toBeVisible();
  await expect(services).toHaveAttribute('aria-expanded','true');
  await expect(services).toHaveAttribute('aria-controls','desktop-services-menu');
  await expect(panel.locator('.menu-link')).toHaveCount(8);
  await expect(panel.locator('.menu-group-title')).toHaveText(['Build the solution','Design the experience','Operate & grow']);
  await expect(page.getByRole('menu')).toHaveCount(0);

  // فتح قائمة أخرى يغلق الأولى.
  await expand(page,'desktop','industries').click();
  await expect(page.locator('#desktop-industries-menu')).toBeVisible();
  await expect(panel).toBeHidden();
  await expect(services).toHaveAttribute('aria-expanded','false');
  await expect(page.locator('#desktop-industries-menu .menu-link')).toHaveCount(4);

  // Escape يغلق ويعيد التركيز إلى زر القائمة.
  await page.keyboard.press('Escape');
  await expect(page.locator('#desktop-industries-menu')).toBeHidden();
  await expect(expand(page,'desktop','industries')).toBeFocused();

  // النقر خارج الهيدر يغلق.
  await expand(page,'desktop','work').click();
  await expect(page.locator('#desktop-work-menu')).toBeVisible();
  await page.locator('main h1').first().click();
  await expect(page.locator('#desktop-work-menu')).toBeHidden();
});

test('desktop menus open from the keyboard, focus the first link, and close when focus leaves the header',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/?lang=ar',{waitUntil:'domcontentloaded'});
  await desktopReady(page);
  const services=expand(page,'desktop','services');
  await services.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#desktop-services-menu')).toBeVisible();
  await expect(page.locator('#desktop-services-menu a').first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(services).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('#desktop-services-menu a').first()).toBeFocused();
  // انتقال التركيز إلى خارج الهيدر يغلق القائمة.
  await page.locator('main a').first().focus();
  await expect(page.locator('#desktop-services-menu')).toBeHidden();
});

test('rapid toggling settles in a consistent state without leftover animations',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/?lang=en',{waitUntil:'domcontentloaded'});
  await desktopReady(page);
  const services=expand(page,'desktop','services');
  for(let i=0;i<7;i++)await services.click({delay:0});
  await expect(services).toHaveAttribute('aria-expanded','true');
  await expect(page.locator('#desktop-services-menu')).toBeVisible();
  await expect(async()=>{
    const style=await page.locator('#desktop-services-menu').evaluate(el=>({opacity:getComputedStyle(el).opacity,clip:getComputedStyle(el).clipPath}));
    expect(style.opacity).toBe('1');
    expect(['none','inset(0%)','inset(0px)']).toContain(style.clip);
  }).toPass({timeout:5000});
  await services.click();
  await expect(page.locator('#desktop-services-menu')).toBeHidden();
});

test('work menu filters the work page by service and marks the current link',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/work?lang=en',{waitUntil:'domcontentloaded'});
  await desktopReady(page);
  await expect(page.locator('.me-desktop-nav .me-nav-link[href^="/work"]')).toHaveAttribute('aria-current','page');
  await expand(page,'desktop','work').click();
  const links=page.locator('#desktop-work-menu .menu-link');
  const hrefs=await links.evaluateAll(nodes=>nodes.map(node=>node.getAttribute('href')));
  expect(hrefs.length).toBeGreaterThan(0);
  for(const href of hrefs)expect(href).toMatch(/^\/work\?category=[a-z-]+&lang=en$/);
  await page.locator('#desktop-work-menu .menu-link[href^="/work?category=websites"]').click();
  await expect(page).toHaveURL(/\/work\?category=websites&lang=en$/);
  await expect(page.locator('#desktop-work-menu')).toBeHidden();
  await expect(page.locator('.pf-index-group')).toHaveCount(1);
  await expect(page.locator('.pills button[aria-pressed=true]').last()).toContainText('Web');
  await expand(page,'desktop','work').click();
  await expect(page.locator('#desktop-work-menu .menu-link[href^="/work?category=websites"]')).toHaveAttribute('aria-current','page');
});

test('mobile menu keeps the scroll position, locks the background only while open and returns focus',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/?lang=ar',{waitUntil:'domcontentloaded'});
  await openMobile(page);
  await page.locator('.me-menu-toggle').click();
  await expect(page.locator('.me-mobile-nav')).toBeHidden();
  await page.evaluate(()=>window.scrollTo({top:900,behavior:'instant'}));
  await expect.poll(()=>page.evaluate(()=>Math.round(window.scrollY))).toBe(900);
  const toggle=page.locator('.me-menu-toggle');
  const bodyWidth=()=>page.evaluate(()=>document.body.getBoundingClientRect().width);
  const widthBefore=await bodyWidth();
  await tap(page,'.me-menu-toggle');
  const menu=page.locator('.me-mobile-nav');
  await expect(menu).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-expanded','true');
  await expect(toggle).toHaveAttribute('aria-controls','me-mobile-navigation');
  expect(await page.evaluate(()=>document.documentElement.style.overflow)).toBe('hidden');
  // قفل التمرير لا يغيّر عرض الصفحة خلف القائمة (لا إعادة تدفق ولا قفز)، سواء كان شريط التمرير يأخذ مساحة أم لا.
  expect(await bodyWidth()).toBe(widthBefore);
  await page.mouse.wheel(0,600);
  await page.waitForTimeout(300);
  expect(await page.evaluate(()=>Math.round(window.scrollY))).toBe(900);
  // القائمة تغطي باقي الشاشة أسفل الهيدر، والأدوات (اللغة والوضع) ظاهرة، وزر ابدأ مشروعك داخلها.
  const box=await menu.boundingBox();const header=await page.locator('.me-header-row').boundingBox();
  expect(box&&header&&Math.abs(box.y-(header.y+header.height))<=2).toBe(true);
  expect(box&&Math.abs(box.y+box.height-844)<=2).toBe(true);
  await expect(page.locator('.me-language')).toBeVisible();
  await expect(page.locator('.theme-toggle')).toBeVisible();
  await expect(menu.locator('.me-project-mobile')).toBeVisible();
  await expect(menu.locator('a[href="/contact"]')).toBeVisible();
  // لا يغطي زر المساعد الثابت (أسفل الشاشة) زر ابدأ مشروعك داخل القائمة.
  const covered=await menu.locator('.me-project-mobile').evaluate(el=>{const r=el.getBoundingClientRect();return [r.left+8,r.left+r.width/2,r.right-8].some(x=>{const hit=document.elementFromPoint(x,r.top+r.height/2);return !hit||!el.contains(hit)})});
  expect(covered,'start-a-project button covered').toBe(false);

  // الأقسام قابلة للتوسيع.
  const sectionToggle=page.locator('.me-mobile-nav .menu-expand[data-menu=industries]');
  await tap(page,'.me-mobile-nav .menu-expand[data-menu=industries]');
  await expect(sectionToggle).toHaveAttribute('aria-expanded','true');
  await expect(page.locator('#mobile-industries-list .menu-link')).toHaveCount(4);

  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute('aria-expanded','false');
  expect(await page.evaluate(()=>document.documentElement.style.overflow)).toBe('');
  expect(await page.evaluate(()=>Math.round(window.scrollY))).toBe(900);
  // كل فتح جديد يبدأ بالأقسام مطوية.
  await tap(page,'.me-menu-toggle');
  await expect(sectionToggle).toHaveAttribute('aria-expanded','false');
});

test('mobile menu links navigate, close the menu and unlock scrolling',async({page})=>{
  await page.setViewportSize({width:360,height:740});
  await page.goto('/?lang=en',{waitUntil:'domcontentloaded'});
  await openMobile(page);
  await page.locator('.me-mobile-nav .menu-expand[data-menu=services]').click();
  await page.locator('#mobile-services-list a[href^="/services/business-systems"]').click();
  await expect(page).toHaveURL(/\/services\/business-systems\?lang=en$/);
  await expect(page.locator('.me-mobile-nav')).toBeHidden();
  expect(await page.evaluate(()=>document.documentElement.style.overflow)).toBe('');
  await openMobile(page);
  await expect(page.locator('.me-mobile-nav .nav-item-row a[href^="/services"]').first()).toHaveAttribute('aria-current','true');
});

test('header fits without overflow or overlap from 360 to 1920px in both languages',async({page})=>{
  test.setTimeout(180000);
  for(const lang of ['ar','en']){
    await page.goto('/?lang='+lang,{waitUntil:'domcontentloaded'});
    // نقطة التحول 1100px (Header.css وDESKTOP في Header.tsx)؛ قيس بين 1100 و1279 فلم يظهر تداخل أو التفاف باللغتين.
    for(const width of [360,390,768,1024,1099,1100,1190,1279,1280,1440,1920]){
      await page.setViewportSize({width,height:900});
      const result=await page.evaluate(()=>{
        const rect=(selector:string)=>{const el=document.querySelector(selector);if(!el)return null;const r=el.getBoundingClientRect();return r.width&&r.height?r:null};
        const brand=rect('.me-header-brand'),nav=rect('.me-desktop-nav'),tools=rect('.me-header-tools'),row=rect('.me-header-row');
        const overlap=(a:DOMRect|null,b:DOMRect|null)=>!!a&&!!b&&a.left<b.right-1&&b.left<a.right-1;
        const wraps=[...document.querySelectorAll('.me-nav-link')].some(link=>link.getBoundingClientRect().height>48);
        return {overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,overlap:overlap(brand,nav)||overlap(nav,tools)||overlap(brand,tools),wraps,
          inside:!!row&&[brand,nav,tools].every(r=>!r||(r.left>=row.left-1&&r.right<=row.right+1)),nav:!!nav};
      });
      expect(result.overflow,`${lang} ${width}px overflow`).toBeLessThanOrEqual(1);
      expect(result.overlap,`${lang} ${width}px overlap`).toBe(false);
      expect(result.wraps,`${lang} ${width}px nav wraps`).toBe(false);
      expect(result.inside,`${lang} ${width}px inside row`).toBe(true);
      expect(result.nav,`${lang} ${width}px desktop nav`).toBe(width>=1100);
    }
  }
});

test('language and theme persist across navigation and reload',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/?lang=ar',{waitUntil:'domcontentloaded'});
  await desktopReady(page);
  const html=page.locator('html');
  if(await html.getAttribute('data-theme')!=='dark')await page.locator('.theme-toggle').click();
  await expect(html).toHaveAttribute('data-theme','dark');
  await page.locator('.me-language').click();
  await expect(html).toHaveAttribute('dir','ltr');
  await page.locator('.me-desktop-nav .me-nav-link[href^="/industries"]').click();
  await expect(page).toHaveURL(/\/industries\?lang=en$/);
  await expect(html).toHaveAttribute('data-theme','dark');
  await expect(page.locator('h1')).toContainText('Digital solutions');
  await page.reload({waitUntil:'domcontentloaded'});
  await expect(html).toHaveAttribute('data-theme','dark');
  await expect(page.locator('.me-language')).toHaveAttribute('href',/lang=ar/);
});

test('sticky header changes background on scroll and does not cover anchored headings',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/industries?lang=en',{waitUntil:'domcontentloaded'});
  await desktopReady(page);
  const header=page.locator('.me-header');
  await expect(header).not.toHaveAttribute('data-scrolled');
  await page.evaluate(()=>window.scrollTo({top:600,behavior:'instant'}));
  await expect(header).toHaveAttribute('data-scrolled','true');
  expect((await header.boundingBox())?.y).toBe(0);
  await page.locator('.industries-jump a[href="#stores"]').click();
  await expect(async()=>{
    const headerBottom=await header.evaluate(el=>el.getBoundingClientRect().bottom);
    // القسم يبدأ أسفل الهيدر مباشرة (scroll-padding-top = ارتفاع الهيدر + 16px)، وعنوانه داخله ظاهر.
    const sectionTop=await page.locator('#stores').evaluate(el=>el.getBoundingClientRect().top);
    expect(sectionTop).toBeGreaterThanOrEqual(headerBottom);
    expect(sectionTop-headerBottom).toBeLessThan(40);
    await expect(page.locator('#stores-title')).toBeInViewport();
  }).toPass({timeout:5000});
  // رابط قطاع من القائمة يصل إلى قسمه.
  await expand(page,'desktop','industries').click();
  await page.locator('#desktop-industries-menu a[href="/industries/factories?lang=en"]').click();
  await expect(page).toHaveURL(/\/industries\/factories\?lang=en$/);
  await expect(page.locator('#desktop-industries-menu')).toBeHidden();
});

test('reduced motion opens and closes menus instantly',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.setViewportSize({width:390,height:844});
  await page.goto('/?lang=en',{waitUntil:'domcontentloaded'});
  await openMobile(page);
  const style=await page.locator('.me-mobile-nav').evaluate(el=>({opacity:getComputedStyle(el).opacity,clip:el.style.clipPath,transform:el.style.transform}));
  expect(style).toEqual({opacity:'1',clip:'',transform:''});
  await page.locator('.me-menu-toggle').click();
  await expect(page.locator('.me-mobile-nav')).toBeHidden();
});

test('a navigation link clicked right after load works before and after hydration',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/?lang=en',{waitUntil:'commit'});
  await page.locator('.me-desktop-nav .me-nav-link[href^="/faq"]').click();
  await expect(page).toHaveURL(/\/faq\?lang=en$/);
  await expect(page.locator('main h1')).toBeVisible();
});

// حالات الواجهة لا تعتمد على معدل الإطارات: على جهاز مُجهد (إطار كل ~700ms) يخفف GSAP التأخر فتتباطأ الحركة،
// لكن القائمة يجب أن تُغلق خلال زمن حقيقي قريب من مدة حركتها (السبب الجذري لإخفاقات WebKit في المرحلة 06).
test('menus close on time even when frames are heavily delayed',async({page,browserName})=>{
  test.skip(browserName!=='chromium','one engine is enough for the timing guarantee');
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/?lang=en',{waitUntil:'domcontentloaded'});
  await desktopReady(page);
  await expand(page,'desktop','services').click();
  await expect(page.locator('#desktop-services-menu')).toBeVisible();
  const ms=await page.evaluate(async()=>{
    let block=true;const burn=()=>{if(!block)return;const t=performance.now();while(performance.now()-t<700){}requestAnimationFrame(burn)};requestAnimationFrame(burn);
    const panel=document.getElementById('desktop-services-menu')!;const t0=performance.now();
    document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));
    while(!panel.hidden&&performance.now()-t0<15000)await new Promise(r=>setTimeout(r,50));
    block=false;return Math.round(performance.now()-t0);
  });
  expect(ms,'close time under heavy jank').toBeLessThan(2500);
});
