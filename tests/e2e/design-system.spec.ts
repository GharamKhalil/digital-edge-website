import {test,expect,type Page} from '@playwright/test';

// المرحلة 03: معايير قبول نظام التصميم في المتصفح: الاتجاه، لوحة المفاتيح، أهداف اللمس، تباعد الحروف العربية،
// تعيين الوضع قبل الرسم، وعدم الفيض الأفقي على 360px.

async function overflow(page:Page){return page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)}
async function hydrated(page:Page){
  await expect(async()=>{const html=page.locator('html'),before=await html.getAttribute('data-theme');await page.locator('.theme-toggle').click();await expect(html).not.toHaveAttribute('data-theme',before??'',{timeout:1500})}).toPass({timeout:30000});
}

for(const lang of ['ar','en'] as const){
  test(`reference page (${lang}): renders, no overflow at 360/1440, no console errors`,async({page})=>{
    const errors:string[]=[];page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('pageerror',e=>errors.push(e.message));
    // One load, then resize: a second page.goto would replace a still-loading document, and WebKit reports the
    // outgoing page's cancelled imports as errors (see docs/RUNTIME-STABILITY-REPORT.md).
    await page.setViewportSize({width:360,height:900});
    expect((await page.goto(`/design-system?lang=${lang}`,{waitUntil:'load'}))?.status()).toBe(200);
    await hydrated(page);
    await expect(page.locator('html')).toHaveAttribute('dir',lang==='ar'?'rtl':'ltr');
    await expect(page.locator('h1')).toHaveCount(1);
    for(const width of [360,1440]){
      await page.setViewportSize({width,height:900});
      expect(await overflow(page),`overflow at ${width}px`).toBeLessThanOrEqual(1);
    }
    expect(errors).toEqual([]);
  });

  test(`tabs follow reading direction with arrow keys (${lang})`,async({page})=>{
    await page.goto(`/design-system?lang=${lang}`,{waitUntil:'load'});await hydrated(page);
    const tabs=page.getByRole('tablist').getByRole('tab');
    // انتظر استجابة التبويبات نفسها؛ تهيئة المظهر لا تثبت اكتمال ترطيب كل مكوّن.
    await expect(async()=>{
      await tabs.first().focus();
      await page.keyboard.press('ArrowRight');
      await expect(tabs.nth(lang==='en'?1:2)).toHaveAttribute('aria-selected','true',{timeout:1500});
    }).toPass({timeout:30000});
    await expect(tabs.nth(lang==='en'?1:2)).toBeFocused();
    await page.keyboard.press('Home');await expect(tabs.first()).toHaveAttribute('aria-selected','true');
    await page.keyboard.press('End');await expect(tabs.last()).toHaveAttribute('aria-selected','true');
    await expect(page.getByRole('tabpanel').filter({visible:true})).toHaveCount(1);
  });
}

test('dialog traps focus, closes with Escape and returns focus; accordion toggles',async({page})=>{
  await page.goto('/design-system?lang=en',{waitUntil:'load'});await hydrated(page);
  // Keyboard users open it with Enter; Safari does not focus a button on mouse click, so focus return is tested the keyboard way.
  const trigger=page.getByRole('button',{name:'Open dialog'});
  await trigger.focus();
  await page.keyboard.press('Enter');
  const dialog=page.getByRole('dialog',{name:'Confirm archive'});
  await expect(dialog).toBeVisible();
  expect(await dialog.evaluate(el=>el.contains(document.activeElement))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  const question=page.getByRole('button',{name:'How do we start?'});
  await expect(question).toHaveAttribute('aria-expanded','false');
  await question.click();
  await expect(question).toHaveAttribute('aria-expanded','true');
  await expect(page.getByRole('region',{name:'How do we start?'})).toBeVisible();
});

test('every interactive design-system control is at least 44px tall',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/design-system?lang=ar',{waitUntil:'load'});
  const small=await page.locator('.dsr .ds-btn, .dsr .ds-icon-btn, .dsr .ds-tabs__tab, .dsr .ds-accordion__trigger, .dsr .ds-check, .dsr .ds-control').evaluateAll(nodes=>
    nodes.filter(node=>(node as HTMLElement).offsetParent!==null).map(node=>({cls:node.className,h:Math.round(node.getBoundingClientRect().height)})).filter(item=>item.h<44));
  expect(small).toEqual([]);
});

test('Arabic is never letter-spaced; English keeps its typographic tracking',async({page})=>{
  await page.goto('/?lang=ar',{waitUntil:'load'});
  const arabic=await page.locator('h1, h2, .eyebrow').evaluateAll(nodes=>nodes.slice(0,12).map(node=>getComputedStyle(node).letterSpacing));
  expect(arabic.length).toBeGreaterThan(0);
  expect(arabic.every(value=>value==='normal')).toBe(true);
  await page.goto('/services/websites?lang=en',{waitUntil:'load'});
  expect(await page.locator('.pf h1').first().evaluate(node=>getComputedStyle(node).letterSpacing)).not.toBe('normal');
});

test('theme is chosen before first paint (no flash) and follows the system preference',async({page})=>{
  await page.emulateMedia({colorScheme:'dark'});
  let themeAtParse:string|null|undefined;
  await page.exposeFunction('reportTheme',(value:string|null)=>{themeAtParse??=value});
  await page.addInitScript(()=>document.addEventListener('readystatechange',()=>{if(document.readyState==='interactive')(window as unknown as {reportTheme:(v:string|null)=>void}).reportTheme(document.documentElement.getAttribute('data-theme'))},{once:true}));
  await page.goto('/?lang=en',{waitUntil:'load'});
  expect(themeAtParse).toBe('dark');
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
});

for(const lang of ['ar','en'] as const){
  test(`key pages have no horizontal overflow at 360px (${lang})`,async({page})=>{
    await page.setViewportSize({width:360,height:780});
    for(const route of ['/','/services','/services/business-systems','/services/store-operations','/work','/about','/faq','/contact','/project-builder']){
      expect((await page.goto(`${route}?lang=${lang}`,{waitUntil:'load'}))?.status(),route).toBe(200);
      expect(await overflow(page),`${route} overflow at 360px`).toBeLessThanOrEqual(1);
    }
  });
}
