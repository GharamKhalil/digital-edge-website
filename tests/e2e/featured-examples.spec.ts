import {test,expect} from '@playwright/test';
import {brandingExamples} from '../../content/portfolio/branding-examples';

test('featured work links every illustrative example to its description and WhatsApp',async({page})=>{
  const ids=['jamalak-factory','abaad-real-estate','nawa-technology','madar','leen','sufra','sihati','sufrah','wasel','azyaa','rahal',...brandingExamples.map(project=>project.id)];
  for(const lang of ['ar','en'] as const)for(const width of [390,1440]){
    await page.setViewportSize({width,height:900});
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto('/?lang='+lang,{waitUntil:'domcontentloaded'});
    await expect(page.locator('.home-hero')).toHaveAttribute('data-entered','',{timeout:20000});
    const carousel=page.locator('.home-featured .work-carousel');
    await carousel.scrollIntoViewIfNeeded();
    const seen=new Set<string>();
    const totalText=await carousel.locator('.work-controls [role="status"]').innerText();
    const total=Number(totalText.match(/\/\s*(\d+)/)?.[1]);
    expect(total).toBeGreaterThanOrEqual(ids.length);
    for(let i=0;i<total;i++){
      const card=carousel.locator('.featured-card.is-featured');
      const imagePath=(await card.locator('.featured-image img').getAttribute('src'))?.split(/[?#]/,1)[0];
      expect(['/assets/store.webp','/assets/systems.webp','/assets/mobile.webp']).not.toContain(imagePath);
      const link=card.locator('a.featured-view');
      const target=await link.count()?await link.getAttribute('href'):null;
      const id=target?.split('#example-')[1];
      if(id&&ids.includes(id)){
        seen.add(id);
        await expect(card.locator('h3')).not.toBeEmpty();
        await expect(card.locator('.featured-copy p')).not.toBeEmpty();
        await expect(card.locator('.featured-image')).toHaveAttribute('href',target!);
        await expect(card.locator('.featured-image img')).toHaveCSS('object-fit',id==='jamalak-factory'?'cover':'fill');
        await expect(card.locator('.featured-enlarge')).toHaveCount(0);
        const swatches=card.locator('.featured-colors [role="img"]');
        expect(await swatches.count()).toBeGreaterThanOrEqual(2);
        const branding=brandingExamples.find(project=>project.id===id);
        if(branding){
          await expect(swatches.nth(0)).toHaveAttribute('aria-label',branding.background);
          await expect(swatches.nth(1)).toHaveAttribute('aria-label',branding.accent);
        }
        await expect(card.locator('.featured-contact')).toHaveAttribute('href','https://wa.me/966571882335');
        await expect(card.locator('.featured-contact')).toBeVisible();
        await expect(link).toBeVisible();
      }
      await carousel.locator('.work-controls button').last().click();
    }
    expect([...seen].sort()).toEqual([...ids].sort());
    if(lang==='ar')await carousel.screenshot({path:`reports/featured-examples-${width}.png`,animations:'disabled'});
    const chosen=carousel.locator('.featured-card.is-featured a.featured-view');
    const chosenHref=await chosen.getAttribute('href');
    await chosen.click();
    await expect(page).toHaveURL(/\/work(?:\?lang=en)?#example-/);
    const selectedId=chosenHref!.split('#')[1];
    const destination=page.locator(`[id="${selectedId}"]`);
    await expect(destination).toBeVisible();
    await expect(destination.locator('p')).not.toBeEmpty();
    const bounds=await destination.boundingBox();
    expect(bounds!.y).toBeLessThan(350);
    for(const id of ['jamalak-factory','madar','sihati']){
      await page.goto(`/work${lang==='en'?'?lang=en':''}#example-${id}`,{waitUntil:'domcontentloaded'});
      await expect(page.locator(`[id="example-${id}"] p`)).not.toBeEmpty();
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  }
});

test('featured work remains usable in the dark theme',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.addInitScript(()=>localStorage.setItem('manufacturing-edge-theme','dark'));
  await page.goto('/?lang=ar',{waitUntil:'domcontentloaded'});
  const card=page.locator('.home-featured .featured-card.is-featured');
  await card.scrollIntoViewIfNeeded();
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await expect(card.locator('.featured-view')).toBeVisible();
  await expect(card.locator('.featured-contact')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
});
