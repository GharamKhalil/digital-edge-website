import {test,expect} from '@playwright/test';
import {mkdir} from 'node:fs/promises';

test('capture current visual baseline',async({page,browserName})=>{
  test.skip(browserName!=='chromium','One browser is sufficient for this local baseline');
  test.setTimeout(180000);
  const dir='reports/phase01/visual-baseline';
  await mkdir(dir,{recursive:true});
  for(const [label,width,height] of [['desktop',1440,900],['mobile',390,844]] as const){
    await page.setViewportSize({width,height});
    for(const [name,path] of [['home','/'],['services','/services'],['work','/work'],['project','/work/concepts/smile-clinic'],['admin-gate','/admin']] as const){
      expect((await page.goto(path+'?lang=ar',{waitUntil:'domcontentloaded'}))?.status()).toBe(200);
      await expect(page.locator('main')).toBeVisible();
      await page.screenshot({path:`${dir}/${label}-${name}.png`,fullPage:true,animations:'disabled'});
      if(name==='home'){
        await page.locator('.pf-showcase').screenshot({path:`${dir}/${label}-live-gallery.png`,animations:'disabled'});
        await page.locator('header').first().screenshot({path:`${dir}/${label}-header.png`,animations:'disabled'});
        if(label==='mobile'){
          await page.locator('.me-menu-toggle').click();
          await expect(page.locator('.me-mobile-nav')).toBeVisible();
          await page.screenshot({path:`${dir}/${label}-menu.png`,animations:'disabled'});
        }
      }
    }
  }
});
