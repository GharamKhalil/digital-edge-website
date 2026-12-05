import {test,expect} from '@playwright/test';
import {websiteExamples} from '../../content/portfolio/website-examples';

test('Jamalak fills the foreground of the website service hero',async({page})=>{
  for(const lang of ['ar','en'] as const)for(const width of [320,390,768,1440]){
    await page.setViewportSize({width,height:900});
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto('/services/websites?lang='+lang,{waitUntil:'domcontentloaded'});
    const stack=page.locator('.pf-svc-stack'),cards=stack.locator('.pf-stack-item');
    await expect(cards).toHaveCount(3);
    await expect(cards.nth(0)).toHaveClass(/\bs2\b/);
    await expect(cards.nth(2)).toHaveClass(/\bs0\b/);
    await expect(cards.nth(0)).toHaveCSS('z-index','3');
    const image=cards.nth(0).locator('img');
    await expect(image).toHaveAttribute('src',websiteExamples[0].image);
    await expect(image).toHaveCSS('height',/px/);
    const bounds=await image.boundingBox();
    expect(bounds!.width).toBeGreaterThan(0);
    await expect.poll(()=>image.evaluate((img:HTMLImageElement)=>img.naturalWidth)).toBeGreaterThan(0);
    const ratio=await image.evaluate((img:HTMLImageElement)=>[img.clientWidth/img.clientHeight,img.naturalWidth/img.naturalHeight]);
    expect(Math.abs(ratio[0]-1.5)).toBeLessThan(.02);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    if(lang==='ar'&&(width===390||width===1440))await page.locator('.pf-svc-hero').screenshot({path:`reports/website-hero-foreground-${width}.png`,animations:'disabled'});
  }
  await page.goto('/services/ecommerce?lang=en',{waitUntil:'domcontentloaded'});
  await expect(page.locator('.pf-svc-stack .pf-stack-item').first()).toHaveClass(/\bs0\b/);
});

test('the same three illustrative website examples appear in the service page and live gallery',async({page,request})=>{
  for(const item of websiteExamples)expect((await request.get(item.image)).status(),item.image).toBe(200);
  for(const lang of ['ar','en'] as const)for(const width of [320,390,768,1440]){
    await page.setViewportSize({width,height:900});
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto('/?lang='+lang,{waitUntil:'domcontentloaded'});
    const cards=page.locator('.pf-showcase-cards > .pf-website-example');
    await page.locator('.pf-showcase').scrollIntoViewIfNeeded();
    await expect(cards).toHaveCount(3);
    await expect(cards.locator('a')).toHaveCount(0);
    await expect(cards.locator('img')).toHaveCount(3);
    for(let i=0;i<3;i++){
      await expect(cards.nth(i).locator('.project-frame-header')).toContainText(websiteExamples[i].name[lang]);
      await expect(cards.nth(i).locator('.pf-website-example-number')).toHaveText(String(i+1).padStart(2,'0'));
      await expect(cards.nth(i).locator('img')).toHaveAttribute('src',websiteExamples[i].image);
      await expect.poll(()=>cards.nth(i).locator('img').evaluate((img:HTMLImageElement)=>img.naturalWidth)).toBeGreaterThan(0);
      const ratio=await cards.nth(i).locator('img').evaluate((img:HTMLImageElement)=>[img.clientWidth/img.clientHeight,img.naturalWidth/img.naturalHeight]);
      expect(Math.abs(ratio[0]-(i===0?1.5:ratio[1]))).toBeLessThan(.02);
    }
    const liveBoxes=await cards.locator('.pf-website-example-image').evaluateAll(items=>items.map(item=>({width:item.getBoundingClientRect().width,height:item.getBoundingClientRect().height})));
    expect(Math.max(...liveBoxes.map(box=>box.width))-Math.min(...liveBoxes.map(box=>box.width))).toBeLessThanOrEqual(1);
    const liveFrames=await cards.locator('.pf-website-example-frame').evaluateAll(items=>items.map(item=>({width:item.getBoundingClientRect().width,height:item.getBoundingClientRect().height})));
    expect(Math.max(...liveFrames.map(box=>box.width))-Math.min(...liveFrames.map(box=>box.width))).toBeLessThanOrEqual(1);
    await expect.poll(()=>page.locator('.pf-showcase-cards').evaluate(stage=>{
      const bottom=stage.getBoundingClientRect().bottom;
      return Math.max(...Array.from(stage.querySelectorAll(':scope > .pf-showcase-card')).map(card=>card.getBoundingClientRect().bottom-bottom));
    })).toBeLessThanOrEqual(2);
    await expect(page.locator('.pf-showcase-list .pf-service-arrow')).toHaveCount(8);
    expect(await page.locator('.pf-website-caption-list').evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
    const positions=await page.evaluate(()=>({caption:document.querySelector('.pf-website-caption-list')!.getBoundingClientRect().bottom,card:document.querySelector('.pf-website-example.c0')!.getBoundingClientRect().top}));
    expect(positions.caption).toBeLessThanOrEqual(positions.card+1);
    if(lang==='ar'&&(width===390||width===1440))await page.locator('.pf-showcase').screenshot({path:`reports/website-showcase-${width}.png`,animations:'disabled'});
    await page.goto('/services/websites?lang='+lang,{waitUntil:'domcontentloaded'});
    const section=page.locator('#projects'), rows=section.locator('.pf-project-row');
    await expect(rows).toHaveCount(3);
    await expect(section).not.toContainText(lang==='ar'?'ابتسامة':'Smile Clinic');
    for(let i=0;i<3;i++){
      await expect(rows.nth(i)).toContainText(websiteExamples[i].name[lang]);
      await expect(rows.nth(i).locator('.project-frame-header')).toContainText(websiteExamples[i].name[lang]);
      await expect(rows.nth(i).locator('.pf-website-project-number')).toHaveText(String(i+1).padStart(2,'0'));
      await expect(rows.nth(i).locator('img')).toHaveAttribute('src',websiteExamples[i].image);
      await rows.nth(i).locator('img').scrollIntoViewIfNeeded();
      await expect.poll(()=>rows.nth(i).locator('img').evaluate((img:HTMLImageElement)=>img.naturalWidth)).toBeGreaterThan(0);
      const ratio=await rows.nth(i).locator('img').evaluate((img:HTMLImageElement)=>[img.clientWidth/img.clientHeight,img.naturalWidth/img.naturalHeight]);
      expect(Math.abs(ratio[0]-(i===0?1.5:ratio[1]))).toBeLessThan(.02);
      await expect(rows.nth(i).locator('.pf-swatches i')).toHaveCount(5);
      await expect(rows.nth(i).locator('.pf-mini-features li')).toHaveCount(5);
      await expect(rows.nth(i).locator('a')).toHaveCount(0);
    }
    await expect(section.locator('.pf-project-row.flip')).toHaveCount(1);
    const boxes=await rows.locator('.pf-row-visual').evaluateAll(items=>items.map(item=>({width:item.getBoundingClientRect().width,height:item.getBoundingClientRect().height})));
    expect(Math.max(...boxes.map(box=>box.width))-Math.min(...boxes.map(box=>box.width))).toBeLessThanOrEqual(1);
    const frames=await rows.locator('.project-frame').evaluateAll(items=>items.map(item=>({width:item.getBoundingClientRect().width,height:item.getBoundingClientRect().height})));
    expect(Math.max(...frames.map(box=>box.width))-Math.min(...frames.map(box=>box.width))).toBeLessThanOrEqual(1);
    for(const frame of frames)expect(frame.height).toBeGreaterThan(32);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    if(lang==='ar'&&(width===390||width===1440)){
      await section.screenshot({path:`reports/website-examples-${width}.png`,animations:'disabled'});
    }
  }
});

test('website example cards on the work page use the same images and omit retired project and request links',async({page})=>{
  for(const lang of ['ar','en']){
    await page.goto('/work?category=websites&lang='+lang,{waitUntil:'domcontentloaded'});
    const cards=page.locator('.pf-index-group .pf-website-project-row');
    await expect(cards).toHaveCount(3);
    for(let i=0;i<3;i++)await expect(cards.nth(i).locator('img')).toHaveAttribute('src',websiteExamples[i].image);
    await expect(page.locator('.pf-index')).not.toContainText(lang==='ar'?'ابتسامة':'Smile Clinic');
    await expect(page.locator('a[href*="reference="]')).toHaveCount(0);
  }
});
