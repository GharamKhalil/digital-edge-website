import {expect,test} from '@playwright/test';

test('systems designs appear in the gallery, service page, and filtered portfolio',async({page,request})=>{
  const examples=[
    {id:'edara',ar:'إدارة',en:'Edara'},
    {id:'makhzon',ar:'مخزون',en:'Makhzon'},
    {id:'masnaa',ar:'مصنع',en:'Masnaa'},
  ];
  for(const example of examples)expect((await request.get(`/assets/portfolio/systems/${example.id}.png`)).status()).toBe(200);
  for(const lang of ['ar','en'] as const)for(const width of [390,768,1440]){
    await page.setViewportSize({width,height:900});
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto('/?lang='+lang,{waitUntil:'domcontentloaded'});
    await expect(page.locator('.home-hero')).toHaveAttribute('data-entered','',{timeout:20000});
    const row=page.locator('.pf-showcase-list li').nth(3);
    await expect(row.locator('a')).toHaveAttribute('href',lang==='ar'?'/services/business-systems':'/services/business-systems?lang=en');
    await row.locator('button').evaluate((button:HTMLButtonElement)=>button.click());
    const stage=page.locator('.pf-showcase-cards');
    await expect(stage).toHaveAttribute('data-service','business-systems');
    const cards=stage.locator(':scope > .pf-showcase-card');
    await expect(cards).toHaveCount(3);
    for(let i=0;i<examples.length;i++){
      await expect(cards.nth(i).locator('.pf-website-example-bar')).toContainText(examples[i][lang]);
      await expect(cards.nth(i).locator('img')).toHaveAttribute('src',`/assets/portfolio/systems/${examples[i].id}.png`);
      await expect(cards.nth(i).locator('img')).toHaveCSS('object-fit','contain');
    }
    if(lang==='ar'&&width!==768)await stage.screenshot({path:`reports/system-showcase-${width}.png`,animations:'disabled'});

    await page.goto('/services/business-systems?lang='+lang,{waitUntil:'domcontentloaded'});
    const hero=page.locator('.pf-svc-stack img'),section=page.locator('#projects'),projects=section.locator('.pf-system-project-row');
    await expect(hero).toHaveCount(3);
    await expect(section).toHaveCount(1);
    await expect(projects).toHaveCount(3);
    for(let i=0;i<examples.length;i++){
      const image=projects.nth(i).locator('img');
      await expect(hero.nth(i)).toHaveAttribute('src',`/assets/portfolio/systems/${examples[i].id}.png`);
      await expect(image).toHaveAttribute('src',`/assets/portfolio/systems/${examples[i].id}.png`);
      await expect(image).toHaveCSS('object-fit','contain');
      await expect(projects.nth(i).locator('h3')).toContainText(examples[i][lang]);
      await expect(projects.nth(i).locator('.pf-row-body p')).not.toBeEmpty();
      await expect(projects.nth(i).locator('.pf-mini-features li')).toHaveCount(6);
      await expect(projects.nth(i).locator('a')).toHaveCount(0);
    }
    await expect(projects.filter({has:page.locator('.pf-row-visual')})).toHaveCount(3);
    await expect(section.locator('.pf-project-row.flip')).toHaveCount(1);
    if(lang==='ar'&&width!==768)await section.screenshot({path:`reports/system-projects-${width}.png`,animations:'disabled'});

    await page.goto('/work?lang='+lang+'&category=business-systems',{waitUntil:'domcontentloaded'});
    const work=page.locator('.pf-index');
    await expect(work.locator('.work-tools')).toHaveCount(1);
    for(const example of examples)await expect(work.locator(`#example-${example.id} h3`)).toContainText(example[lang]);
    await expect(work.locator('.pf-system-project-row')).toHaveCount(3);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  }
});

test('systems portfolio remains usable on small screens in dark mode',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.addInitScript(()=>localStorage.setItem('manufacturing-edge-theme','dark'));
  await page.goto('/work?category=business-systems',{waitUntil:'domcontentloaded'});
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  const gallery=page.locator('.pf-index');
  await expect(gallery.locator('.work-tools input')).toBeVisible();
  await expect(gallery.locator('.pf-system-project-row')).toHaveCount(3);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
});
