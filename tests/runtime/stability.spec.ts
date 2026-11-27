import {test,expect,type Page} from '@playwright/test';
import {expectInteractive,expectOnlyOutgoingCancellations,instrumentDocument,recordRuntimeEvents,saveRuntimeEvents} from './runtime-events';

// تحميل مباشر وإعادة تحميل وتنقل وتجارب ديناميكية. خطوات "navigate" تستبدل المستند؛ بقية الخطوات تعمل
// على صفحة مستقرة ولا يُقبل فيها أي خطأ.

test.beforeEach(async({page})=>{await page.addInitScript(instrumentDocument)});

test('direct loads, reload, navigation and dynamic demos remain interactive',async({page,browserName})=>{
  const {events,state}=recordRuntimeEvents(page);
  const open=async(route:string)=>{
    state.step='navigate '+route;
    expect((await page.goto(route,{waitUntil:'load'}))?.status(),route).toBe(200);
    state.step='on '+route;
  };
  const openAndCheck=async(route:string)=>{await open(route);await expectInteractive(page)};
  try{
    for(const route of ['/?lang=en','/services/websites?lang=en','/work?lang=en','/work/concepts/smile-clinic?lang=en'])await openAndCheck(route);
    state.step='navigate reload';expect((await page.reload({waitUntil:'load'}))?.status()).toBe(200);
    state.step='on reloaded page';await expectInteractive(page);
    state.step='on client navigation';
    await page.locator('.me-desktop-nav a[href*="/work"]').first().click();
    await expect(page).toHaveURL(/\/work/);await expect(page.locator('main')).toBeVisible();
    state.step='on switch language';await page.locator('.me-language').click();await expect(page.locator('html')).toHaveAttribute('dir','rtl');
    await openAndCheck('/?lang=en');
    state.step='on home gallery';
    await checkGallery(page);
    await open('/demos/smile-clinic?lang=en');
    state.step='on 3d demo';
    await expect(page.locator('.demo-shell')).toBeVisible();
    await expect(page.locator('.three-stage-host').first()).toBeVisible({timeout:30000});
    await expect(page.locator('.three-stage-host canvas, .three-stage-host .three-fallback').first()).toBeVisible({timeout:30000});
    await page.waitForTimeout(1500);
  }finally{await saveRuntimeEvents('stability',browserName,events)}
  expectOnlyOutgoingCancellations(events,step=>step.startsWith('on '));
});

async function checkGallery(page:Page){
  const items=page.locator('.pf-showcase-list li');
  await items.nth(2).scrollIntoViewIfNeeded();await items.nth(2).locator('a').focus();
  await expect(items.nth(2)).toHaveClass(/active/);
  await expect(async()=>{const n=await page.locator('.pf-showcase-card').count();expect(n).toBeGreaterThan(0);expect(n).toBeLessThanOrEqual(3)}).toPass({timeout:10000});
}
