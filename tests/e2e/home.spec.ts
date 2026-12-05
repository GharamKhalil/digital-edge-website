import {test,expect} from '@playwright/test';

// المرحلة 07: أقسام الرئيسية — الروابط تعمل، المحتوى من السجلات، الحركة لا تعيق، والترتيب صحيح على الجوال.

test('unified gallery lists eight services in three tracks, and every arrow opens its service page',async({page,request})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/?lang=en',{waitUntil:'domcontentloaded'});
  const section=page.locator('.pf-showcase');
  await expect(section.locator('.pf-showcase-group h3')).toHaveText(['Build the solution','Design the experience','Operate & grow']);
  const rows=section.locator('.pf-service-arrow');
  await expect(rows).toHaveCount(8);
  const hrefs=await rows.evaluateAll(links=>links.map(link=>link.getAttribute('href')!));
  expect(new Set(hrefs).size).toBe(8);
  expect(hrefs).toEqual(['websites','mobile-apps','ecommerce','business-systems','automation-ai','design','social-media','store-operations'].map(slug=>`/services/${slug}?lang=en`));
  for(const href of hrefs){expect(href).toMatch(/^\/services\/[a-z-]+\?lang=en$/);expect((await request.get(href)).status(),href).toBe(200)}
  await expect(page.locator('.home-services')).toHaveCount(0);
});

test('gallery changes on hover, keeps three visuals, and supports selection on mobile',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/?lang=en',{waitUntil:'domcontentloaded'});
  await expect(page.locator('.home-hero')).toHaveAttribute('data-entered','',{timeout:20000});
  const rows=page.locator('.pf-service-select'),stage=page.locator('.pf-showcase-cards');
  await expect(stage).toHaveAttribute('data-service','websites');
  const height=await stage.evaluate(el=>el.getBoundingClientRect().height);
  for(let index=1;index<8;index++){
    await rows.nth(index).hover();
    await expect(rows.nth(index)).toHaveAttribute('aria-pressed','true');
    await expect(stage.locator(':scope > .pf-showcase-card')).toHaveCount(3);
    if(index===1||index===2||index===3||index===4||index===5||index===6)await expect(stage.locator('.pf-website-example-frame img')).toHaveCount(3);
    else await expect(stage.locator('.service-mockup')).toHaveCount(3);
    expect(Math.abs(await stage.evaluate(el=>el.getBoundingClientRect().height)-height)).toBeLessThanOrEqual(1);
  }
  await page.setViewportSize({width:390,height:844});
  await rows.nth(1).click();
  await expect(stage).toHaveAttribute('data-service','mobile-apps');
  await expect(stage.locator('.pf-website-example-frame img')).toHaveCount(3);
});

test('service selection and its details link work separately in both languages',async({page})=>{
  for(const lang of ['ar','en']){
    await page.setViewportSize({width:768,height:900});
    await page.goto('/?lang='+lang,{waitUntil:'domcontentloaded'});
    await expect(page.locator('.home-hero')).toHaveAttribute('data-entered','',{timeout:20000});
    const row=page.locator('.pf-showcase-list li').nth(4);
    await row.locator('button').click();
    await expect(page.locator('.pf-showcase-cards')).toHaveAttribute('data-service','automation-ai');
    await expect(page.locator('.pf-showcase-sticky > :not(.pf-showcase-cards)')).toHaveCount(0);
    await row.locator('a').click();
    await expect(page).toHaveURL(/\/services\/automation-ai/);
  }
});

test('desktop preview follows the selected service within the section without scrolling the page',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/?lang=ar',{waitUntil:'domcontentloaded'});
  await expect(page.locator('.home-hero')).toHaveAttribute('data-entered','',{timeout:20000});
  const rows=page.locator('.pf-showcase-list li'), preview=page.locator('.pf-showcase-sticky');
  await rows.first().scrollIntoViewIfNeeded();
  const initialScroll=await page.evaluate(()=>window.scrollY);
  for(let index=0;index<8;index++){
    await rows.nth(index).locator('button').evaluate((button:HTMLButtonElement)=>button.click());
    await expect(rows.nth(index)).toHaveClass(/active/);
    await expect.poll(()=>preview.evaluate(element=>{
      const area=element.parentElement!.getBoundingClientRect(), row=document.querySelector('.pf-showcase-list li.active')!.getBoundingClientRect(), box=element.getBoundingClientRect();
      const expected=Math.max(area.top,Math.min(area.bottom-box.height,row.top+row.height/2-box.height/2));
      return Math.abs(expected-box.top);
    })).toBeLessThan(2);
    expect(await page.evaluate(()=>window.scrollY)).toBe(initialScroll);
    await expect(page.locator('.pf-showcase-cards > .pf-showcase-card')).toHaveCount(3);
  }
  await page.emulateMedia({reducedMotion:'no-preference'});
  await expect(preview).toHaveCSS('transition-duration','0.5s');
  await expect(preview).toHaveCSS('transition-timing-function','ease-in-out');
});

test('mobile preview appears immediately below each selected service in both languages',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({reducedMotion:'reduce'});
  for(const lang of ['ar','en']){
    await page.goto('/?lang='+lang,{waitUntil:'domcontentloaded'});
    await expect(page.locator('.home-hero')).toHaveAttribute('data-entered','',{timeout:20000});
    const rows=page.locator('.pf-showcase-list li'),preview=page.locator('.pf-showcase-stage');
    await rows.first().scrollIntoViewIfNeeded();
    const initialScroll=await page.evaluate(()=>window.scrollY);
    for(let index=0;index<8;index++){
      await rows.nth(index).locator('button').evaluate((button:HTMLButtonElement)=>button.click());
      await expect(rows.nth(index)).toHaveClass(/active/);
      const relation=await preview.evaluate((element,index)=>{
        const rows=[...document.querySelectorAll('.pf-showcase-list li')];
        const box=element.getBoundingClientRect(),current=rows[index].getBoundingClientRect(),next=rows[index+1]?.getBoundingClientRect();
        return {after:box.top-current.bottom,before:next?next.top-box.bottom:0,scroll:window.scrollY,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth};
      },index);
      expect(relation.after).toBeGreaterThanOrEqual(0);
      expect(relation.before).toBeGreaterThanOrEqual(0);
      expect(relation.scroll).toBe(initialScroll);
      expect(relation.overflow).toBeLessThanOrEqual(1);
      await expect(page.locator('.pf-showcase-cards > .pf-showcase-card')).toHaveCount(3);
      if(index===1)await expect(page.locator('.pf-showcase-cards .pf-website-example-frame img')).toHaveCount(3);
    }
  }
});

test('industries section shows the four sectors and links each to its detail page',async({page,request})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/?lang=ar',{waitUntil:'domcontentloaded'});
  const cards=page.locator('.home-industries .industry-card');
  await expect(cards).toHaveCount(4);
  await expect(cards.locator('h3')).toHaveText(['المصانع','المتاجر','الشركات','المنشآت الخدمية']);
  expect(await cards.evaluateAll(links=>links.map(link=>link.getAttribute('href')))).toEqual(['/industries/factories','/industries/stores','/industries/companies','/industries/service-organizations']);
  expect((await request.get('/industries')).status()).toBe(200);
  await expect(page.locator('.home-industries a[href="/industries"]')).toBeVisible();
});

test('closing call to action and footer links work',async({page,request})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/?lang=ar',{waitUntil:'domcontentloaded'});
  const cta=page.locator('.home-contact');
  await expect(cta.locator('h2')).toHaveText('مشروعك القادم يبدأ هنا');
  await expect(cta.locator('a[href="/project-builder"]')).toBeVisible();
  const footerLinks=await page.locator('#site-footer a[href^="/"]').evaluateAll(links=>[...new Set(links.map(link=>link.getAttribute('href')!))]);
  expect(footerLinks.filter(href=>href.startsWith('/services/'))).toHaveLength(8);
  expect(footerLinks).toContain('/industries');
  for(const href of footerLinks)expect((await request.get(href)).status(),href).toBe(200);
  await expect(page.locator('#site-footer')).toContainText(String(new Date().getFullYear()));
});

test('mobile: sections keep the journey order with no horizontal overflow',async({page})=>{
  for(const lang of ['ar','en']){
    await page.setViewportSize({width:390,height:844});
    await page.goto('/?lang='+lang,{waitUntil:'domcontentloaded'});
    const order=await page.locator('main section').evaluateAll(sections=>sections.map(section=>section.className.split(' ').find((name:string)=>name.startsWith('home-')||name==='pf-showcase')).filter(Boolean));
    const expected=['home-hero','home-intro','pf-showcase','home-industries','home-featured','home-why','home-process','home-technologies','home-faq','home-contact'];
    expect(order.filter(name=>expected.includes(name!))).toEqual(expected);
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
    expect(overflow,lang).toBeLessThanOrEqual(1);
  }
});

test('adjacent sections remain connected across languages and screen sizes',async({page})=>{
  for(const lang of ['ar','en'])for(const width of [390,768,1440]){
    await page.setViewportSize({width,height:900});
    await page.goto('/?lang='+lang,{waitUntil:'domcontentloaded'});
    await expect(page.locator('#service-finder,.home-finder')).toHaveCount(0);
    const gap=await page.locator('.home-industries').evaluate(section=>{
      const next=section.nextElementSibling;
      if(!next?.matches('.home-featured'))return null;
      return next.getBoundingClientRect().top-section.getBoundingClientRect().bottom;
    });
    expect(gap,`${lang} ${width}px`).not.toBeNull();
    expect(Math.abs(gap!),`${lang} ${width}px`).toBeLessThanOrEqual(1);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  }
});

test('section reveals leave every card visible after scrolling, also with reduced motion',async({page})=>{
  for(const reduce of [false,true]){
    await page.emulateMedia({reducedMotion:reduce?'reduce':'no-preference'});
    await page.setViewportSize({width:1440,height:900});
    await page.goto('/?lang=en',{waitUntil:'domcontentloaded'});
    for(const selector of ['.home-industries']){
      // يمر على كل عنصر كما يفعل الزائر: الكشف يحدث عند وصول العنصر إلى نقطة الكشف، لا قبله.
      // (WebKit يضع القسم الطويل بمحاذاة أعلاه فيبقى آخره تحت الشاشة، فلا يُعد ظاهرًا دون الوصول إليه.)
      const items=page.locator(selector+' li');
      for(let index=0;index<await items.count();index++){await items.nth(index).scrollIntoViewIfNeeded();await page.waitForTimeout(120)}
      await expect.poll(()=>page.locator(selector+' li').evaluateAll(items=>items.every(item=>Number(getComputedStyle(item).opacity)===1&&getComputedStyle(item).visibility==='visible')),{timeout:8000}).toBe(true);
    }
  }
});
