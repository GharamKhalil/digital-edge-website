import {test,expect} from '@playwright/test';
import {expectInteractive,expectNoErrors,instrumentDocument,recordRuntimeEvents,saveRuntimeEvents} from './runtime-events';

// التنقل داخل التطبيق لا يستبدل المستند، لذا لا يُقبل هنا أي خطأ على الإطلاق في أي متصفح.

test.beforeEach(async({page})=>{await page.addInitScript(instrumentDocument)});

test('client-side navigation, history, slow network and language switch raise no errors',async({page,browserName})=>{
  const {events,state}=recordRuntimeEvents(page);
  try{
    state.step='load home';
    await page.goto('/?lang=en',{waitUntil:'load'});await expectInteractive(page);
    // Each click supersedes the previous navigation before it finishes.
    state.step='rapid header clicks';
    for(const target of ['/services','/work','/faq','/about']){
      await page.locator(`.me-desktop-nav a[href^="${target}"]`).first().click();
      await page.waitForTimeout(120);
    }
    await expect(page).toHaveURL(/\/about/);await expectInteractive(page);
    // A superseded navigation never commits, so it leaves no history entry (same as Next.js). Build history with
    // completed navigations first, then traverse it.
    state.step='back and forward';
    for(const target of ['/work','/faq']){await page.locator(`.me-desktop-nav a[href^="${target}"]`).first().click();await expect(page).toHaveURL(new RegExp(target));await expect(page.locator('main')).toBeVisible();}
    await page.goBack();await expect(page).toHaveURL(/\/work/);await expect(page.locator('main')).toBeVisible();
    await page.goBack();await expect(page).toHaveURL(/\/about/);await expect(page.locator('main')).toBeVisible();
    await page.goForward();await expect(page).toHaveURL(/\/work/);await expectInteractive(page);
    // Slow network: the first navigation is still waiting for the server when the second one starts.
    state.step='slow network supersede';
    await page.route(/[?&]_rsc=/,async route=>{await new Promise(resolve=>setTimeout(resolve,1500));await route.continue().catch(()=>{})});
    await page.locator('.me-desktop-nav a[href^="/services"]').first().click();
    await page.waitForTimeout(200);
    await page.locator('.me-desktop-nav a[href^="/work"]').first().click();
    await expect(page).toHaveURL(/\/work/,{timeout:20000});await expectInteractive(page);
    await page.unrouteAll({behavior:'ignoreErrors'});
    state.step='switch language';
    await page.locator('.me-language').click();await expect(page.locator('html')).toHaveAttribute('dir','rtl');await expectInteractive(page);
    await page.waitForTimeout(1500);
  }finally{await saveRuntimeEvents('client-navigation',browserName,events)}
  expectNoErrors(events);
});
