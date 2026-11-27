import {test,expect,type Page} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';

async function ready(page:Page){
  await expect(async()=>{
    const html=page.locator('html'),before=await html.getAttribute('data-theme');
    await page.locator('.theme-toggle').click();
    await expect(html).not.toHaveAttribute('data-theme',before??'',{timeout:2000});
  }).toPass({timeout:30000});
}

test('direct loads, reload, navigation and dynamic demos remain interactive',async({page,browserName})=>{
  const events:{kind:string;step:string;url?:string;detail:string}[]=[];let step='initial';
  page.on('pageerror',error=>events.push({step,kind:'pageerror',detail:error.stack||error.message}));
  page.on('console',message=>{if(message.type()==='error'){const detail=message.text();events.push({step,kind:detail.includes('downloadable font: download failed')?'font-download-error':'console',detail});}});
  page.on('requestfailed',request=>{if(request.resourceType()==='script')events.push({step,kind:'script-failed',url:request.url(),detail:request.failure()?.errorText||'unknown'});});
  page.on('response',response=>{if(response.request().resourceType()==='script'&&response.status()>=400)events.push({step,kind:'script-http',url:response.url(),detail:String(response.status())});});
  try{
    for(const route of ['/?lang=en','/services/websites?lang=en','/work?lang=en','/work/concepts/smile-clinic?lang=en']){
      step='direct '+route;
      expect((await page.goto(route,{waitUntil:'load'}))?.status(),route).toBe(200);
      await ready(page);
    }
    step='reload';expect((await page.reload({waitUntil:'load'}))?.status()).toBe(200);await ready(page);
    step='client navigation';
    await page.locator('.me-desktop-nav a[href*="/work"]').first().click();
    await expect(page).toHaveURL(/\/work/);await expect(page.locator('main')).toBeVisible();
    step='switch language';await page.locator('.me-language').click();await expect(page.locator('html')).toHaveAttribute('dir','rtl');
    step='home gallery';
    await page.goto('/?lang=en',{waitUntil:'load'});await ready(page);
    const items=page.locator('.pf-showcase-list li');
    await items.nth(2).scrollIntoViewIfNeeded();await items.nth(2).locator('a').focus();
    await expect(items.nth(2)).toHaveClass(/active/);
    await expect(page.locator('.pf-showcase-card')).toHaveCount(3);
    step='3d demo';expect((await page.goto('/demos/smile-clinic?lang=en',{waitUntil:'load'}))?.status()).toBe(200);
    await expect(page.locator('.demo-shell')).toBeVisible();
    await expect(page.locator('.three-stage-host').first()).toBeVisible({timeout:30000});
    await expect(page.locator('.three-stage-host canvas, .three-stage-host .three-fallback').first()).toBeVisible({timeout:30000});
    await page.waitForTimeout(1500);
    // Font failures are retained in the report; module and JavaScript failures fail this task's runtime check.
    expect(events.filter(event=>event.kind!=='font-download-error')).toEqual([]);
  }finally{
    await mkdir('reports/phase01/runtime',{recursive:true});
    await writeFile(`reports/phase01/runtime/stability-${browserName}-${process.env.RUNTIME_MODE||'dev'}.json`,JSON.stringify(events,null,2));
  }
});
