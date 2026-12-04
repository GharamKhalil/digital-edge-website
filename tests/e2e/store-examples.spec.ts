import {test,expect} from '@playwright/test';

test('ecommerce gallery shows the three illustrative store designs in both languages',async({page,request})=>{
  const examples=[
    {image:'/assets/portfolio/stores/madar-electronics.png',ar:'مدار',en:'Madar'},
    {image:'/assets/portfolio/stores/leen-fashion.png',ar:'لين',en:'Leen'},
    {image:'/assets/portfolio/stores/sufra-restaurant.png',ar:'سُفرة',en:'Sufra'},
  ];
  for(const item of examples)expect((await request.get(item.image)).status(),item.image).toBe(200);
  for(const lang of ['ar','en'] as const)for(const width of [390,1440]){
    await page.setViewportSize({width,height:900});
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto('/?lang='+lang,{waitUntil:'domcontentloaded'});
    await expect(page.locator('.home-hero')).toHaveAttribute('data-entered','',{timeout:20000});
    const row=page.locator('.pf-showcase-list li').nth(2);
    await expect(row.locator('a')).toHaveAttribute('href',lang==='ar'?'/services/ecommerce':'/services/ecommerce?lang=en');
    await row.locator('button').evaluate((button:HTMLButtonElement)=>button.click());
    const stage=page.locator('.pf-showcase-cards');
    await expect(stage).toHaveAttribute('data-service','ecommerce');
    const cards=stage.locator(':scope > .pf-showcase-card');
    await expect(cards).toHaveCount(3);
    await expect(cards.locator('a')).toHaveCount(0);
    for(let i=0;i<examples.length;i++){
      await expect(cards.nth(i).locator('.pf-website-example-bar')).toContainText(examples[i][lang]);
      await expect(cards.nth(i).locator('.pf-website-example-number')).toHaveText(String(i+1).padStart(2,'0'));
      const image=cards.nth(i).locator('img');
      await expect(image).toHaveAttribute('src',examples[i].image);
      await expect(image).toHaveCSS('object-fit','cover');
      await image.scrollIntoViewIfNeeded();
      await expect.poll(()=>image.evaluate((element:HTMLImageElement)=>element.naturalWidth)).toBeGreaterThan(0);
    }
    const frames=await cards.locator('.pf-website-example-frame').evaluateAll(items=>items.map(item=>({width:item.getBoundingClientRect().width,height:item.getBoundingClientRect().height})));
    expect(Math.max(...frames.map(frame=>frame.width))-Math.min(...frames.map(frame=>frame.width))).toBeLessThanOrEqual(1);
    expect(Math.max(...frames.map(frame=>frame.height))-Math.min(...frames.map(frame=>frame.height))).toBeLessThanOrEqual(1);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    if(lang==='ar')await stage.screenshot({path:`reports/store-showcase-${width}.png`,animations:'disabled'});
    await page.locator('.pf-showcase-list li').first().locator('button').evaluate((button:HTMLButtonElement)=>button.click());
    await expect(stage).toHaveAttribute('data-service','websites');
  }
});

test('ecommerce service page presents each store with its own description',async({page})=>{
  const examples=[
    {image:'/assets/portfolio/stores/madar-electronics.png',ar:'مدار',en:'Madar'},
    {image:'/assets/portfolio/stores/leen-fashion.png',ar:'لين',en:'Leen'},
    {image:'/assets/portfolio/stores/sufra-restaurant.png',ar:'سُفرة',en:'Sufra'},
  ];
  for(const lang of ['ar','en'] as const)for(const width of [390,1440]){
    await page.setViewportSize({width,height:900});
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto('/services/ecommerce?lang='+lang,{waitUntil:'domcontentloaded'});
    const hero=page.locator('.pf-svc-stack img');
    await expect(hero).toHaveCount(3);
    if(lang==='ar')await page.locator('.pf-svc-hero').screenshot({path:`reports/store-hero-${width}.png`,animations:'disabled'});
    const section=page.locator('#projects'),rows=section.locator('.pf-website-project-row');
    await expect(section).toHaveCount(1);
    await expect(rows).toHaveCount(3);
    for(let i=0;i<examples.length;i++){
      await expect(hero.nth(i)).toHaveAttribute('src',examples[i].image);
      await expect(rows.nth(i).locator('img')).toHaveAttribute('src',examples[i].image);
      await expect(rows.nth(i).locator('h3')).toContainText(examples[i][lang]);
      await expect(rows.nth(i).locator('.pf-row-body p')).not.toBeEmpty();
      await expect(rows.nth(i).locator('.pf-mini-features li')).toHaveCount(5);
      await expect(rows.nth(i).locator('a')).toHaveCount(0);
      await rows.nth(i).locator('img').scrollIntoViewIfNeeded();
      await expect.poll(()=>rows.nth(i).locator('img').evaluate((element:HTMLImageElement)=>element.naturalWidth)).toBeGreaterThan(0);
    }
    await expect(section.locator('.pf-project-row.flip')).toHaveCount(1);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    if(lang==='ar')await section.screenshot({path:`reports/store-projects-${width}.png`,animations:'disabled'});
  }
});
