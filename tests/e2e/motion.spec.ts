import {test,expect,type Page} from '@playwright/test';

// المرحلة 04: معايير قبول نظام الحركة في المتصفح.

type MotionDebug={triggers:()=>number;tweens:()=>number};
const motionDebug=(page:Page)=>page.evaluate(()=>{const debug=(window as unknown as {__motion?:MotionDebug}).__motion;return debug?{triggers:debug.triggers(),tweens:debug.tweens()}:null});
async function hydrated(page:Page){
  await expect(async()=>{const html=page.locator('html'),before=await html.getAttribute('data-theme');await page.locator('.theme-toggle').click();await expect(html).not.toHaveAttribute('data-theme',before??'',{timeout:1500})}).toPass({timeout:30000});
}
async function replay(page:Page,label:RegExp){
  await page.getByRole('button',{name:label}).click();
  await page.waitForTimeout(1600);
}

test('Arabic text reveal keeps whole words and the real text for screen readers',async({page})=>{
  await page.goto('/design-system?lang=ar',{waitUntil:'load'});await hydrated(page);
  await replay(page,/إعادة تشغيل العروض/);
  const result=await page.locator('[data-testid="motion-demos"] [data-motion="text-reveal"]').evaluateAll(nodes=>nodes.map(node=>{
    const label=node.getAttribute('aria-label')??node.textContent??'';
    const tokens=label.split(/\s+/).filter(Boolean);
    const pieces=Array.from(node.querySelectorAll('[aria-hidden="true"]')).map(piece=>piece.textContent?.trim()??'').filter(Boolean);
    return {label,tokens,pieces,opacity:getComputedStyle(node).opacity};
  }));
  expect(result.length).toBe(2);
  for(const item of result){
    expect(item.label.length).toBeGreaterThan(10);
    // Every split piece is one or more whole words of the original text; no piece is a fragment of a word.
    for(const piece of item.pieces)for(const word of piece.split(/\s+/))expect(item.tokens).toContain(word);
    expect(item.opacity).toBe('1');
  }
});

test('rotating text keeps a fixed size, can be paused, and gives screen readers one sentence',async({page})=>{
  await page.goto('/design-system?lang=en',{waitUntil:'load'});await hydrated(page);
  const rotating=page.locator('[data-testid="motion-demos"] [data-motion="rotating-text"]');
  await expect(rotating.locator('.ds-visually-hidden')).toContainText('Websites & web apps');
  await expect(rotating.locator('.motion-rotating__stack')).toHaveAttribute('aria-hidden','true');
  const sizes=new Set<string>();
  for(let i=0;i<3;i++){const box=await rotating.locator('.motion-rotating__stack').boundingBox();sizes.add(`${Math.round(box!.width)}x${Math.round(box!.height)}`);await page.waitForTimeout(1500)}
  expect([...sizes]).toHaveLength(1);
  const visible=()=>rotating.locator('[data-rotating-item]').evaluateAll(items=>items.findIndex(item=>getComputedStyle(item).visibility!=='hidden'&&Number(getComputedStyle(item).opacity)>0.5));
  await rotating.getByRole('button',{name:'Pause animation'}).click();
  const paused=await visible();
  await page.waitForTimeout(3500);
  expect(await visible()).toBe(paused);
  await expect(rotating.getByRole('button',{name:'Play animation'})).toHaveAttribute('aria-pressed','true');
});

test('reduced motion: nothing hidden, no rotation, gallery switches without animating',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/design-system?lang=en',{waitUntil:'load'});await hydrated(page);
  await replay(page,/Replay demos/);
  const hidden=await page.locator('[data-testid="motion-demos"] [data-motion]').evaluateAll(nodes=>nodes.filter(node=>Number(getComputedStyle(node).opacity)<1||getComputedStyle(node).visibility==='hidden').length);
  expect(hidden).toBe(0);
  await expect(page.locator('.motion-rotating__toggle')).toHaveCount(0);
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/?lang=en',{waitUntil:'load'});await hydrated(page);
  const list=page.locator('.pf-showcase-list li');
  await list.nth(1).evaluate(el=>window.scrollTo({top:el.getBoundingClientRect().top+window.scrollY-innerHeight/2,behavior:'instant'}));
  await list.nth(1).hover();
  await expect(list.nth(1)).toHaveClass(/active/);
  const card=await page.locator('.pf-showcase-cards .pf-showcase-card').first().evaluate(el=>({opacity:getComputedStyle(el).opacity,transform:getComputedStyle(el).transform}));
  expect(card).toEqual({opacity:'1',transform:'none'});
  await expect(page.locator('.pf-showcase-ghost')).toHaveCount(0);
});

test('without JavaScript the motion code hides nothing (element styles stay visible)',async({browser})=>{
  const context=await browser.newContext({javaScriptEnabled:false});
  const page=await context.newPage();
  for(const route of ['/design-system?lang=ar','/?lang=ar']){
    await page.goto(route,{waitUntil:'load'});
    const hidden=await page.locator('[data-motion], .pf-showcase-card').evaluateAll(nodes=>nodes.filter(node=>{const style=getComputedStyle(node);return Number(style.opacity)<1||style.visibility==='hidden'||(node as HTMLElement).style.transform!==''}).length);
    expect(hidden,route).toBe(0);
  }
  await context.close();
});

// TECH-DEBT البند 22 (أُصلح في المرحلة 05): كانت كل صفحة تغلف Site في <Suspense> فيُبث محتواها مخفيًا حتى يكشفه سكربت React.
// يضمن هذا الاختبار أن المحتوى يصل في HTML الأول ويظهر دون JavaScript.
test('pages show their content without JavaScript',async({browser})=>{
  const context=await browser.newContext({javaScriptEnabled:false});
  const page=await context.newPage();
  for(const route of ['/','/services','/services/business-systems','/work','/work/concepts/smile-clinic','/about','/faq','/contact','/project-builder']){
    await page.goto(route+'?lang=ar',{waitUntil:'load'});
    expect(await page.locator('main').evaluate(main=>main.getBoundingClientRect().height),route).toBeGreaterThan(200);
  }
  await context.close();
});

test('no ScrollTrigger or tween is left behind after leaving and returning to a page',async({page})=>{
  await page.goto('/design-system?lang=en',{waitUntil:'load'});await hydrated(page);
  await page.evaluate(()=>window.scrollTo({top:document.body.scrollHeight,behavior:'instant'}));await page.waitForTimeout(1500);
  const first=await motionDebug(page);
  expect(first).not.toBeNull();
  for(let round=0;round<2;round++){
    await page.locator('.me-desktop-nav a[href^="/services"]').first().click();
    await expect(page).toHaveURL(/\/services/);await expect(page.locator('main')).toHaveCount(1);
    await page.waitForTimeout(800);
    expect((await motionDebug(page))!.triggers,'ScrollTriggers after leaving the reference page').toBe(0);
    await page.goBack();await expect(page).toHaveURL(/design-system/);
    await page.evaluate(()=>window.scrollTo({top:document.body.scrollHeight,behavior:'instant'}));await page.waitForTimeout(1500);
    expect((await motionDebug(page))!.triggers,'ScrollTriggers after returning').toBeLessThanOrEqual(first!.triggers);
  }
});

test('live gallery: the previous cards exit underneath, and rapid switching leaves nothing behind',async({page})=>{
  const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));page.on('console',message=>{if(message.type()==='error')errors.push(message.text())});
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/?lang=en',{waitUntil:'load'});await hydrated(page);
  const list=page.locator('.pf-showcase-list li');
  const show=async(i:number)=>{await list.nth(i).evaluate(el=>window.scrollTo({top:el.getBoundingClientRect().top+window.scrollY-innerHeight/2+el.clientHeight/2,behavior:'instant'}));await list.nth(i).hover()};
  await show(0);await expect(list.nth(0)).toHaveClass(/active/);await page.waitForTimeout(1200);
  // The exit layer lives ~0.4s and the switch can already happen while scrolling, so record it on insertion.
  await page.evaluate(()=>{const w=window as unknown as {__ghost?:object};new MutationObserver((records,observer)=>{for(const record of records)for(const node of Array.from(record.addedNodes)){if(node instanceof HTMLElement&&node.classList.contains('pf-showcase-ghost')){w.__ghost={ariaHidden:node.getAttribute('aria-hidden'),inert:node.inert,captions:node.querySelectorAll('.pf-showcase-ghost-card > span').length,links:node.querySelectorAll('a[href]').length};observer.disconnect()}}}).observe(document.querySelector('.pf-showcase-stage')!,{childList:true,subtree:true})});
  await show(1);await expect(list.nth(1)).toHaveClass(/active/);
  const ghostState=await page.waitForFunction(()=>(window as unknown as {__ghost?:object}).__ghost??null,null,{timeout:3000});
  expect(await ghostState.jsonValue()).toEqual({ariaHidden:'true',inert:true,captions:0,links:0});
  await expect(page.locator('.pf-showcase-ghost')).toHaveCount(0,{timeout:3000});
  for(const i of [2,3,4,5,6,7,0,3])await show(i);
  await page.waitForTimeout(1500);
  await expect(page.locator('.pf-showcase-ghost')).toHaveCount(0);
  const live=await page.locator('.pf-showcase-cards .pf-showcase-card').count();
  expect(live).toBeLessThanOrEqual(3);
  const settled=await page.locator('.pf-showcase-cards .pf-showcase-card').evaluateAll(cards=>cards.every(card=>getComputedStyle(card).opacity==='1'));
  expect(settled).toBe(true);
  expect(errors).toEqual([]);
});
