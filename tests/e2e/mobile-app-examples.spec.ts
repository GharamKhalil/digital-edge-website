import {test,expect} from '@playwright/test';

test('mobile app service presents all five illustrative designs in the gallery and details',async({page,request})=>{
  const examples=[
    {id:'sihati',ar:'صحتي',en:'Sihati'},
    {id:'sufrah',ar:'سُفرة',en:'Sufrah'},
    {id:'wasel',ar:'وصل',en:'Wasel'},
    {id:'azyaa',ar:'أزياء',en:'Azyaa'},
    {id:'rahal',ar:'رحّال',en:'Rahal'},
  ];
  for(const example of examples)expect((await request.get(`/assets/portfolio/mobile-apps/${example.id}.png`)).status()).toBe(200);
  for(const lang of ['ar','en'] as const)for(const width of [390,1440]){
    await page.setViewportSize({width,height:900});
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto('/?lang='+lang,{waitUntil:'domcontentloaded'});
    await expect(page.locator('.home-hero')).toHaveAttribute('data-entered','',{timeout:20000});
    const row=page.locator('.pf-showcase-list li').nth(1);
    await expect(row.locator('a')).toHaveAttribute('href',lang==='ar'?'/services/mobile-apps':'/services/mobile-apps?lang=en');
    await row.locator('button').evaluate((button:HTMLButtonElement)=>button.click());
    const stage=page.locator('.pf-showcase-cards');
    await expect(stage).toHaveAttribute('data-service','mobile-apps');
    const cards=stage.locator(':scope > .pf-showcase-card');
    const choices=stage.locator('.pf-mobile-example-switcher button');
    await expect(cards).toHaveCount(3);
    await expect(choices).toHaveCount(5);
    await expect(cards.locator('a')).toHaveCount(0);
    for(let i=0;i<examples.length;i++){
      await expect(choices.nth(i)).toHaveAttribute('aria-label',examples[i][lang]);
      await choices.nth(i).click();
      await expect(choices.nth(i)).toHaveAttribute('aria-pressed','true');
      const image=cards.first().locator('img');
      await expect(image).toHaveAttribute('src',`/assets/portfolio/mobile-apps/${examples[i].id}.png`);
      await expect(image).toHaveCSS('object-fit','contain');
      await expect.poll(()=>image.evaluate((el:HTMLImageElement)=>el.naturalWidth)).toBeGreaterThan(0);
    }
    if(lang==='ar')await stage.screenshot({path:`reports/mobile-app-showcase-${width}.png`,animations:'disabled'});
    await page.goto('/services/mobile-apps?lang='+lang,{waitUntil:'domcontentloaded'});
    const hero=page.locator('.pf-svc-stack img'),section=page.locator('#projects'),projects=section.locator('.pf-mobile-project-row');
    await expect(hero).toHaveCount(3);
    await expect(section).toHaveCount(1);
    await expect(projects).toHaveCount(5);
    for(let i=0;i<examples.length;i++){
      await expect(projects.nth(i).locator('h3')).toContainText(examples[i][lang]);
      await expect(projects.nth(i).locator('.pf-row-body p')).not.toBeEmpty();
      await expect(projects.nth(i).locator('img')).toHaveAttribute('src',`/assets/portfolio/mobile-apps/${examples[i].id}.png`);
      await expect(projects.nth(i).locator('img')).toHaveCSS('object-fit','contain');
      await expect(projects.nth(i).locator('a')).toHaveCount(0);
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    if(lang==='ar')await section.screenshot({path:`reports/mobile-app-projects-${width}.png`,animations:'disabled'});
  }
});
