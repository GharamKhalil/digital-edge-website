import {expect,test} from '@playwright/test';
import {serviceCatalog} from '../../content/catalog/services';

test('all service examples remain visible without project links in both languages',async({page})=>{
  for(const lang of ['ar','en']){
    await page.setViewportSize({width:lang==='ar'?390:1440,height:850});
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto('/?lang='+lang,{waitUntil:'domcontentloaded'});
    const rows=page.locator('.pf-showcase-list li');
    await expect(rows).toHaveCount(8);
    for(let index=0;index<8;index++){
      await rows.nth(index).locator('.pf-service-select').click();
      const cards=page.locator('.pf-showcase-cards');
      await expect(cards.locator(':scope > .pf-showcase-card')).toHaveCount(3);
      await expect(cards.locator('a')).toHaveCount(0);
      await expect(rows.nth(index).locator('.pf-service-arrow')).toHaveAttribute('href',/\/services\//);
    }
    for(const service of serviceCatalog){
      await page.goto('/services/'+service.slug+'?lang='+lang,{waitUntil:'domcontentloaded'});
      await expect(page.locator('a[href^="/demos/"]')).toHaveCount(0);
      await expect(page.locator('.pf-row-visual[href]')).toHaveCount(0);
      await expect(page.locator('.pf-status.live')).toHaveCount(0);
    }
  }
});

test('old demo routes cannot run but the static artwork remains available',async({request,page})=>{
  for(const slug of ['smile-clinic','jamalak-factory','store','inventory']){
    expect((await request.get('/demos/'+slug)).status()).toBe(404);
  }
  for(const path of ['/static-demos/jamalak-factory','/static-demos/jamalak-factory/','/static-demos/jamalak-factory/index','/static-demos/jamalak-factory/index.html','/static-demos/jamalak-factory/%69ndex.html']){
    const response=await request.get(path,{maxRedirects:0});
    expect(response.status()).toBe(302);
    expect(response.headers().location).toBe('/work');
  }
  expect((await request.get('/static-demos/jamalak-factory/assets/aloe.webp')).status()).toBe(200);
  await page.goto('/demos?lang=en',{waitUntil:'domcontentloaded'});
  await expect(page.locator('.demo-grid .demo-tile')).toHaveCount(9);
  await expect(page.locator('.demo-grid a')).toHaveCount(0);
  for(const lang of ['ar','en'])for(const path of ['/work/concepts/smile-clinic','/work/samples/commerce-studio']){
    await page.goto(path+'?lang='+lang,{waitUntil:'domcontentloaded'});
    await expect(page.locator('a[href^="/demos/"]')).toHaveCount(0);
    await expect(page.locator('.pf-status.live')).toHaveCount(0);
  }
});
