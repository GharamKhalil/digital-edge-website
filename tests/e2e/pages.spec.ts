import {test,expect} from '@playwright/test';

// المرحلة 08: الصفحات الداخلية — صفحات القطاعات، المسار، الوصف، بحث الأسئلة، السياسات، 404، ومن نحن.

const sectors=[['factories','المصانع','Factories'],['stores','المتاجر','Stores'],['companies','الشركات','Companies'],['service-organizations','المنشآت الخدمية','Service organisations']];

test('each industry detail page shows challenges, matched services, examples and a call to action',async({page,request})=>{
  await page.setViewportSize({width:1440,height:900});
  for(const [id,ar,en] of sectors){
    const response=await page.goto('/industries/'+id+'?lang=en',{waitUntil:'domcontentloaded'});
    expect(response?.status(),id).toBe(200);
    await expect(page.locator('h1')).toHaveText(en);
    await expect(page.locator('.ds-breadcrumbs li')).toHaveText(['Home','Industries',en]);
    await expect(page.locator('.ds-breadcrumbs [aria-current=page]')).toHaveText(en);
    await expect(page.locator('.industry-challenges li')).toHaveCount(3);
    const services=await page.locator('.industry-solution-grid a').evaluateAll(links=>links.map(link=>link.getAttribute('href')!));
    expect(services.length,id+' services').toBeGreaterThan(2);
    for(const href of services.slice(0,2))expect((await request.get(href)).status(),href).toBe(200);
    await expect(page.locator('.industry-detail-actions a[href^="/project-builder"]')).toBeVisible();
    await page.goto('/industries/'+id+'?lang=ar',{waitUntil:'domcontentloaded'});
    await expect(page.locator('h1')).toHaveText(ar);
  }
  expect((await page.goto('/industries/not-a-sector'))?.status()).toBe(404);
});

test('the general industries page links every sector to its detail page',async({page})=>{
  await page.goto('/industries?lang=en',{waitUntil:'domcontentloaded'});
  expect(await page.locator('.industry-more').evaluateAll(links=>links.map(link=>link.getAttribute('href')))).toEqual(sectors.map(([id])=>'/industries/'+id+'?lang=en'));
});

test('service pages show breadcrumbs back to services',async({page})=>{
  await page.goto('/services/business-systems?lang=en',{waitUntil:'domcontentloaded'});
  const crumbs=page.locator('.ds-breadcrumbs');
  await expect(crumbs.locator('a').nth(1)).toHaveAttribute('href','/services?lang=en');
  await expect(crumbs.locator('[aria-current=page]')).toBeVisible();
});

test('every public page has a title and a meta description',async({page})=>{
  for(const path of ['/','/about','/services','/services/websites','/industries','/industries/stores','/work','/faq','/contact','/project-builder','/legal/privacy','/legal/terms']){
    await page.goto(path,{waitUntil:'domcontentloaded'});
    expect((await page.title()).trim().length,path+' title').toBeGreaterThan(3);
    const description=await page.locator('meta[name="description"]').getAttribute('content');
    expect((description??'').trim().length,path+' description').toBeGreaterThan(20);
  }
});

test('FAQ search filters questions, announces the count and shows a clear empty state',async({page})=>{
  await page.goto('/faq?lang=en',{waitUntil:'domcontentloaded'});
  await expect(async()=>{const html=page.locator('html'),before=await html.getAttribute('data-theme');await page.locator('.theme-toggle').click();await expect(html).not.toHaveAttribute('data-theme',before??'',{timeout:1500})}).toPass({timeout:30000});
  const search=page.locator('.faq-search input');
  const questions=page.locator('.faq-category details');
  await expect(async()=>{await search.fill('support');await expect(page.locator('.faq-count')).toContainText(/result/,{timeout:1500})}).toPass({timeout:20000});
  const filtered=await questions.count();
  expect(filtered).toBeGreaterThan(0);
  expect(filtered).toBeLessThan(8);
  await search.fill('zzqx-no-match');
  await expect(page.locator('.faq-empty')).toBeVisible();
  await expect(page.locator('.faq-empty h2')).toHaveText('No questions match your search');
  await page.locator('.faq-empty button').click();
  await expect(questions).toHaveCount(8);
});

test('legal pages show the draft notice, breadcrumbs, and are not indexed',async({page})=>{
  for(const slug of ['privacy','terms','contracting','support']){
    await page.goto('/legal/'+slug,{waitUntil:'domcontentloaded'});
    await expect(page.locator('.legal-draft')).toContainText('مسودة');
    await expect(page.locator('.ds-breadcrumbs')).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content',/noindex/);
  }
});

test('404 is bilingual, inside the site, with links back and no technical details',async({page})=>{
  const response=await page.goto('/this-page-does-not-exist?lang=en',{waitUntil:'domcontentloaded'});
  expect(response?.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('Page not found.');
  await expect(page.locator('.me-header')).toBeVisible();
  await expect(page.locator('.not-found a[href="/?lang=en"]')).toBeVisible();
  await expect(page.locator('body')).not.toContainText(/stack|Error:|at Object/);
  await page.goto('/this-page-does-not-exist?lang=ar',{waitUntil:'domcontentloaded'});
  await expect(page.locator('h1')).toHaveText('هذه الصفحة غير موجودة.');
});

test('about presents vision, mission and values',async({page})=>{
  await page.goto('/about?lang=en',{waitUntil:'domcontentloaded'});
  for(const heading of ['Our vision','Our mission','Our values'])await expect(page.locator('.about-purpose h3',{hasText:heading})).toBeVisible();
  await expect(page.locator('.about-values li')).toHaveCount(4);
});

// المرحلة 09: ترتيب الأعمال، والتجارب المضمنة الآمنة، وتحميل 3D عند الحاجة فقط.
test('work page sort is shareable in the URL, applies, and resets',async({page})=>{
  await page.goto('/work?lang=en',{waitUntil:'domcontentloaded'});
  const select=page.locator('.sort-field select');
  await expect(async()=>{await select.selectOption('latest');await expect(page).toHaveURL(/sort=latest/,{timeout:1500})}).toPass({timeout:30000});
  await expect(select).toHaveValue('latest');
  await page.reload({waitUntil:'domcontentloaded'});
  await expect(page.locator('.sort-field select')).toHaveValue('latest');
  // بعد إعادة التحميل ننتظر اكتمال hydration (يتكرر الاختيار حتى يستجيب) كما في الاختيار الأول.
  await expect(async()=>{await page.locator('.sort-field select').selectOption('featured');await expect(page).not.toHaveURL(/sort=/,{timeout:1500})}).toPass({timeout:30000});
});

test('static demos are sandboxed without microphone access',async({page})=>{
  await page.goto('/demos/jamalak-factory?lang=en',{waitUntil:'domcontentloaded'});
  const frame=page.locator('.demo-stage iframe');
  await expect(frame).toHaveAttribute('sandbox','allow-scripts allow-same-origin');
  await expect(frame).toHaveAttribute('src',/^\/static-demos\/jamalak-factory\/index\.html/);
  expect(await frame.getAttribute('allow')).not.toContain('microphone');
});

test('the 3D library loads only on the 3D demo, not on the home or work pages',async({page})=>{
  const threeRequests:string[]=[];
  page.on('request',request=>{if(/\/three(\.module)?(\.js|\.min\.js)?(\?|$)|\/deps\/three\.js|three\.core|three\.module/.test(request.url()))threeRequests.push(request.url())});
  for(const path of ['/?lang=en','/work?lang=en']){await page.goto(path,{waitUntil:'load'});await page.waitForTimeout(1500)}
  expect(threeRequests,'three on home/work').toEqual([]);
  await page.goto('/demos/smile-clinic?lang=en',{waitUntil:'load'});
  await expect(page.locator('.three-stage-host canvas, .three-stage-host .three-fallback').first()).toBeVisible({timeout:60000});
  expect(threeRequests.length,'three loaded for the 3D demo').toBeGreaterThan(0);
});
