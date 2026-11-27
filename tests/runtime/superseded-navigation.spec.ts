import {test,expect} from '@playwright/test';
import {expectInteractive,instrumentDocument,recordRuntimeEvents,saveRuntimeEvents,type RuntimeEvent} from './runtime-events';

// إعادة إنتاج سباق التنقل الملغى (TECH-DEBT البند 15): على شبكة بطيئة يبقى تنقل الصفحة الأولى جاريًا، ثم تأتي نقرة ثانية
// تلغيه. المطلوب: الصفحة الثانية تكتمل، وعنصر main واحد، ولا خطأ في الصفحة المعروضة. Chromium فقط (تقييد الشبكة عبر CDP).

// The throttled tests are Chromium-only (CDP); the regression test at the end runs in every browser.
const chromiumOnly=(browserName:string)=>test.skip(browserName!=='chromium','Network throttling uses the Chromium DevTools protocol');
test.beforeEach(async({page})=>{await page.addInitScript(instrumentDocument)});

const slowMobile={offline:false,latency:150,downloadThroughput:40*1024,uploadThroughput:20*1024};
// The second click is either another page, or the language switch (same page, ?lang=ar) as in stability.spec.ts.
const seconds=[
  {key:'page',name:'other page',selector:'.me-desktop-nav a[href^="/faq"]',url:/\/faq/,dir:'ltr'},
  // The switch links to the page currently on screen: home if /work has not committed yet, otherwise /work.
  {key:'lang',name:'language switch',selector:'.me-language',url:/\/(work)?\?lang=ar$/,dir:'rtl'},
] as const;

for(const second of seconds)for(const delay of [150,400,800,1500]){
  test(`${second.name} clicked ${delay}ms into a slow navigation completes without errors`,async({page,browserName})=>{
    const {events,state}=recordRuntimeEvents(page);
    chromiumOnly(browserName);
    const cdp=await page.context().newCDPSession(page);
    try{
      state.step='load home';
      await page.goto('/?lang=en',{waitUntil:'load'});await expectInteractive(page);
      await cdp.send('Network.enable');
      await cdp.send('Network.emulateNetworkConditions',slowMobile);
      state.step='first navigation (slow)';
      await page.locator('.me-desktop-nav a[href^="/work"]').first().click();
      await page.waitForTimeout(delay);
      state.step='second navigation supersedes';
      await page.locator(second.selector).first().click();
      await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1});
      state.step='settled';
      await expect(page).toHaveURL(second.url,{timeout:30000});
      await expect(page.locator('html')).toHaveAttribute('dir',second.dir);
      await expect(page.locator('main')).toHaveCount(1);
      await expectInteractive(page);
      await page.waitForTimeout(1000);
    }finally{await saveRuntimeEvents(`superseded-${second.key}-${delay}`,browserName,events)}
    const active=events.filter((event:RuntimeEvent)=>event.type==='pageerror'||(event.type==='in-page'&&!event.inPage?.leaving));
    expect(active,'errors in the displayed page').toEqual([]);
  });
}

// The narrow window seen in stability.spec.ts: the address bar already shows /work (history updated) while the page is
// still committing and streaming; the language switch is clicked at that moment.
for(const delay of [0,50,150,300]){
  test(`language switch clicked ${delay}ms after the URL changes, while the page still streams`,async({page,browserName})=>{
    const {events,state}=recordRuntimeEvents(page);
    chromiumOnly(browserName);
    const cdp=await page.context().newCDPSession(page);
    try{
      state.step='load home';
      await page.goto('/?lang=en',{waitUntil:'load'});await expectInteractive(page);
      await cdp.send('Network.enable');
      await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:40,downloadThroughput:120*1024,uploadThroughput:60*1024});
      state.step='first navigation';
      await page.locator('.me-desktop-nav a[href^="/work"]').first().click();
      await expect(page).toHaveURL(/\/work/,{timeout:30000});
      if(delay)await page.waitForTimeout(delay);
      state.step='language switch during commit';
      await page.locator('.me-language').first().click();
      await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1});
      state.step='settled';
      await expect(page.locator('html')).toHaveAttribute('dir','rtl',{timeout:30000});
      await expect(page).toHaveURL(/\/work\?lang=ar$/);
      await expect(page.locator('main')).toHaveCount(1);
      await expectInteractive(page);
      await page.waitForTimeout(1000);
    }finally{await saveRuntimeEvents(`superseded-commit-${delay}`,browserName,events)}
    const active=events.filter((event:RuntimeEvent)=>event.type==='pageerror'||(event.type==='in-page'&&!event.inPage?.leaving));
    expect(active,'errors in the displayed page').toEqual([]);
  });
}

// The sequence that reproduced the race (2 in 10 runs on Vinext 1.0.0-beta.5, dev): from the Smile Clinic concept page,
// a client navigation to /work, then the language switch the moment the URL changes. Run with --repeat-each to measure.
// Fixed upstream in Vinext 1.4.x: the abort handle is released before the Flight response is handed to React.
test('language switch right after navigating away from a concept page (regression)',async({page,browserName},info)=>{
  const {events,state}=recordRuntimeEvents(page);
  try{
    state.step='load concept';await page.goto('/work/concepts/smile-clinic?lang=en',{waitUntil:'load'});await expectInteractive(page);
    state.step='reload';await page.reload({waitUntil:'load'});state.step='on reloaded';await expectInteractive(page);
    state.step='on client navigation';await page.locator('.me-desktop-nav a[href*="/work"]').first().click();
    await expect(page).toHaveURL(/\/work/);await expect(page.locator('main').first()).toBeVisible();
    state.step='on switch language';await page.locator('.me-language').click();
    await expect(page.locator('html')).toHaveAttribute('dir','rtl',{timeout:20000});
    await expect(page.locator('main')).toHaveCount(1);
    await expectInteractive(page);
    await page.waitForTimeout(1000);
  }finally{await saveRuntimeEvents(`superseded-regression-${info.repeatEachIndex}`,browserName,events)}
  expect(events.filter((event:RuntimeEvent)=>event.type==='pageerror'||(event.type==='in-page'&&!event.inPage?.leaving)),'errors in the displayed page').toEqual([]);
});
