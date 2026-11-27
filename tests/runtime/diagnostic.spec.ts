import {test,expect} from '@playwright/test';
import {expectInteractive,expectOnlyOutgoingCancellations,instrumentDocument,recordRuntimeEvents,saveRuntimeEvents} from './runtime-events';

// تنقل مبكر متعمد: يُحمّل مستند جديد بمجرد DOMContentLoaded قبل اكتمال إقلاع المستند السابق.
// إلغاء وحدات وطلبات المستند المغادر متوقع ويُسجل؛ أي خطأ في مستند معروض يُفشل الاختبار.

test.beforeEach(async({page})=>{await page.addInitScript(instrumentDocument)});

test('early document navigations leave every displayed page working',async({page,browserName})=>{
  const {events,state}=recordRuntimeEvents(page);
  const routes=['/?lang=en','/services?lang=en','/services/websites?lang=en','/work?lang=en','/work/concepts/smile-clinic?lang=en','/work/samples/commerce-studio?lang=en','/faq?lang=en','/contact?lang=en','/project-builder?lang=en','/admin/login?lang=en'];
  try{
    for(let round=1;round<=3;round++)for(const route of routes){
      state.step=`early ${round} ${route}`;
      expect((await page.goto(route,{waitUntil:'domcontentloaded'}))?.status(),route).toBe(200);
      await expect(page.locator('main')).toBeVisible();
    }
    state.step='reload while loading';
    await page.reload({waitUntil:'domcontentloaded'});
    state.step='navigate to settled page';
    await page.goto('/work?lang=en',{waitUntil:'load'});
    // From here the test stays on pages it has settled on, so nothing may be reported.
    state.step='settled: interact';
    await expectInteractive(page);
    await page.locator('.me-desktop-nav a[href^="/services"]').first().click();
    await expect(page).toHaveURL(/\/services/);await expectInteractive(page);
    await page.waitForTimeout(1500);
  }finally{await saveRuntimeEvents('diagnostic',browserName,events)}
  expectOnlyOutgoingCancellations(events,step=>step.startsWith('settled:'));
});
