import {test,expect,type Page} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';

const slug='isolated-admin-integration';
const name='Isolated Project Alpha';
const updated='Isolated Project Updated';
const screenshots='reports/phase01/admin-integration-screens';
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/aV8AAAAASUVORK5CYII=','base64');

async function open(page:Page,path:string){
  const response=await page.goto(path+(path.includes('?')?'&':'?')+'lang=en',{waitUntil:'domcontentloaded'});
  expect(response?.status(),path).toBe(200);
}
async function gallery(page:Page,service:string,visible:boolean,title=updated){
  await open(page,'/');
  const item=page.locator('.pf-showcase-list li').filter({has:page.locator(`a[href*="/services/${service}"]`)});
  await item.scrollIntoViewIfNeeded();
  await expect(async()=>{await item.locator('a').focus();await expect(item).toHaveClass(/active/,{timeout:2000})}).toPass({timeout:20000});
  const cards=page.locator('.pf-showcase-card');
  await expect(async()=>{const n=await cards.count();expect(n).toBeGreaterThan(0);expect(n).toBeLessThanOrEqual(3)}).toPass({timeout:10000});
  // المرحلة 04: حركة المعرض يديرها GSAP (animations/stacked-gallery.ts) بدل حركة CSS pfIn.
  await expect(page.locator('.pf-showcase-cards[data-motion="gsap"]')).toHaveCount(1);
  const match=cards.filter({hasText:title});
  await expect(match).toHaveCount(visible?1:0);
  // المرحلة 02: أعمال الإدارة المنشورة تتقدم على النماذج والعينات في المعرض.
  if(visible){await expect(match).toHaveAttribute('href',new RegExp('/work/'+slug));await expect(cards.first()).toHaveAttribute('href',new RegExp('/work/'+slug));}
  const links=await cards.evaluateAll(nodes=>nodes.map(node=>(node as HTMLAnchorElement).getAttribute('href')));
  expect(new Set(links).size).toBe(links.length);
}

test('isolated D1 and local sign-in: project lifecycle',async({page,browser})=>{
  await mkdir(screenshots,{recursive:true});
  const anonymous=await browser.newContext({baseURL:'http://127.0.0.1:5185'});
  const other=await anonymous.newPage();
  const payload={slug,title:'Blocked',description:'Blocked test',category:'websites',kind:'client',cover:'/assets/store.webp',published:true};
  expect((await other.request.get('/api/projects?all=1')).status()).toBe(403);
  expect((await other.request.post('/api/projects',{data:payload})).status()).toBe(403);
  expect((await other.request.get('/api/projects?all=1',{headers:{'oai-authenticated-user-id':'local_seedy','oai-authenticated-user-email':'seedy@sites.test'}})).status()).toBe(403);
  expect((await other.request.get('/api/projects?all=1',{headers:{cookie:'__sites_local_auth=invalid'}})).status()).toBe(403);
  expect((await other.request.get('/signin-with-chatgpt',{headers:{origin:'https://invalid.example'},maxRedirects:0})).status()).toBe(403);
  await open(other,'/admin/projects/new');
  await expect(other.locator('.project-editor')).toHaveCount(0);

  await open(page,'/signin-with-chatgpt?return_to=%2Fadmin%3Flang%3Den');
  await expect(page.getByRole('button',{name:'Enroll my account'})).toBeVisible();
  expect((await page.request.post('/api/projects',{data:payload})).status()).toBe(403);
  await expect(async()=>{const html=page.locator('html'),before=await html.getAttribute('data-theme');await page.locator('.theme-toggle').click();await expect(html).not.toHaveAttribute('data-theme',before??'',{timeout:1500});}).toPass({timeout:20000});
  await page.getByRole('button',{name:'Enroll my account'}).click();
  await expect(page.locator('.admin-toolbar')).toBeVisible();
  const authCookies=await page.context().cookies();
  const cookie=authCookies.find(c=>c.name==='__sites_local_auth');
  expect(cookie?.httpOnly).toBe(true);expect(cookie?.sameSite).toBe('Lax');
  expect(cookie?.value).toMatch(/^[0-9a-f]{64}$/);
  expect((await other.request.get('/api/projects?all=1',{headers:{cookie:'__sites_local_auth=1'}})).status()).toBe(403);
  await page.locator('main').screenshot({path:`${screenshots}/01-admin.png`,animations:'disabled'});

  await open(page,'/admin/projects/new');
  await expect(page.locator('.project-editor')).toBeVisible();
  await page.locator('main').screenshot({path:`${screenshots}/02-editor.png`,animations:'disabled'});
  await page.getByLabel('Arabic title').fill(name);
  await page.getByLabel('English title').fill(name);
  await page.getByLabel('URL slug', {exact:false}).fill(slug);
  await page.getByLabel('Arabic description').fill('Isolated integration test description.');
  await page.getByLabel('English description').fill('Isolated integration test description.');
  await page.getByLabel('Related service').selectOption('websites');
  const upload=page.waitForResponse(r=>r.url().endsWith('/api/media')&&r.request().method()==='POST');
  await page.getByLabel('Cover image').setInputFiles({name:'integration.png',mimeType:'image/png',buffer:png});
  const uploadResponse=await upload;expect(uploadResponse.status()).toBe(200);
  const {url:mediaUrl}=await uploadResponse.json() as {url:string};
  expect(mediaUrl).toMatch(/^\/media\/projects\//);
  await writeFile(`${screenshots}/test-media-key.txt`,mediaUrl.replace('/media/',''));
  await expect(page.getByLabel('Or an existing image path')).toHaveValue(mediaUrl);
  async function save(){
    const response=page.waitForResponse(r=>r.url().endsWith('/api/projects')&&r.request().method()==='POST');
    await page.getByRole('button',{name:'Save project'}).click();
    const result=await response;expect(result.status(),await result.text()).toBe(200);
    await expect(page.getByRole('status').filter({hasText:'Project saved'})).toBeVisible();
    return await result.json() as {id:string};
  }
  const draft=await save();
  expect((await other.request.get('/api/projects')).status()).toBe(200);
  expect(JSON.stringify(await (await other.request.get('/api/projects')).json())).not.toContain(slug);
  expect((await other.goto('/work/'+slug))?.status()).toBe(404);
  expect((await other.request.get(mediaUrl)).status(),'draft image is private').toBe(404);
  expect((await page.request.get(mediaUrl)).status(),'owner sees the draft image').toBe(200);
  const again=await page.request.post('/api/media',{multipart:{file:{name:'copy.png',mimeType:'image/png',buffer:png}}});
  expect((await again.json() as {url:string}).url,'same file, same key').toBe(mediaUrl);
  const fake=await page.request.post('/api/media',{multipart:{file:{name:'fake.png',mimeType:'image/png',buffer:Buffer.from('<svg onload=alert(1)>')}}});
  expect(fake.status()).toBe(400);
  const incomplete=await page.request.post('/api/projects',{data:{slug:'incomplete-publish',title:'Incomplete',category:'websites',kind:'client',published:true}});
  expect(incomplete.status()).toBe(422);
  await open(page,'/admin/projects/'+draft.id+'/preview');
  await expect(page.locator('.admin-preview-bar')).toContainText('visitors cannot see');
  await expect(page.getByRole('heading',{name,exact:true})).toBeVisible();
  await page.locator('main').screenshot({path:`${screenshots}/07-preview.png`,animations:'disabled'});
  await open(other,'/admin/projects/'+draft.id+'/preview');
  await expect(other.locator('.admin-preview-bar')).toHaveCount(0);
  await open(page,'/admin/projects/'+draft.id+'/edit');
  await page.getByLabel('Published').check();await save();
  await open(other,'/work');await expect(other.getByText(name,{exact:true})).toBeVisible();
  await other.locator('main').screenshot({path:`${screenshots}/03-published-work.png`,animations:'disabled'});
  await open(other,'/services/websites');await expect(other.getByText(name,{exact:true})).toBeVisible();
  await other.locator('main').screenshot({path:`${screenshots}/04-service.png`,animations:'disabled'});
  await gallery(other,'websites',true,name);
  await other.locator('.pf-showcase').screenshot({path:`${screenshots}/05-live-gallery.png`,animations:'disabled'});
  await open(other,'/work/'+slug);await expect(other.getByRole('heading',{name,exact:true})).toBeVisible();
  expect((await other.request.get(mediaUrl)).status()).toBe(200);
  await other.locator('main').screenshot({path:`${screenshots}/06-project-detail.png`,animations:'disabled'});

  await open(page,'/admin/projects/'+draft.id+'/edit');
  await expect(page.getByLabel('English title')).toHaveValue(name);
  await page.getByLabel('Arabic title').fill(updated);await page.getByLabel('English title').fill(updated);await save();
  for(const path of ['/work','/services/websites','/work/'+slug]){await open(other,path);await expect(other.getByText(updated,{exact:true}).first()).toBeVisible();}
  await gallery(other,'websites',true,updated);
  await page.getByLabel('Related service').selectOption('ecommerce');await save();
  await open(other,'/services/websites');await expect(other.getByText(updated,{exact:true})).toHaveCount(0);
  await open(other,'/services/ecommerce');await expect(other.getByText(updated,{exact:true})).toBeVisible();
  await gallery(other,'websites',false);await gallery(other,'ecommerce',true);
  await page.getByLabel('URL slug', {exact:false}).fill(slug+'-renamed');await save();
  const moved=await other.request.get('/work/'+slug+'?lang=en',{maxRedirects:0});
  expect([307,308]).toContain(moved.status());
  expect(moved.headers().location).toContain('/work/'+slug+'-renamed?lang=en');
  await page.getByLabel('URL slug', {exact:false}).fill(slug);await save();
  page.once('dialog',dialog=>dialog.dismiss());
  await page.getByLabel('Archived', {exact:false}).check();
  await page.getByRole('button',{name:'Save project'}).click();
  await open(other,'/work/'+slug);await expect(other.getByText(updated,{exact:true}).first(),'cancelled archive keeps it public').toBeVisible();
  await page.getByLabel('Archived', {exact:false}).uncheck();
  page.once('dialog',dialog=>dialog.accept());
  await page.getByLabel('Archived', {exact:false}).check();await save();
  expect(JSON.stringify(await (await other.request.get('/api/projects')).json())).not.toContain(slug);
  expect((await other.goto('/work/'+slug))?.status()).toBe(404);
  await open(other,'/services/ecommerce');await expect(other.getByText(updated,{exact:true})).toHaveCount(0);
  await gallery(other,'ecommerce',false);
  expect((await other.request.get(mediaUrl)).status(),'archived image is private again').toBe(404);
  await page.getByLabel('Archived', {exact:false}).uncheck();await save();
  await open(other,'/work/'+slug);await expect(other.getByText(updated,{exact:true}).first()).toBeVisible();
  await page.goto('/signout-with-chatgpt?return_to=%2Fadmin');
  expect((await page.request.get('/api/projects?all=1')).status()).toBe(403);
  expect((await page.request.post('/api/projects',{data:payload})).status()).toBe(403);
  expect((await page.request.post('/api/projects',{data:{...payload,id:draft.id,title:'Forged edit',published:true}})).status()).toBe(403);
  await open(other,'/work/'+slug);await expect(other.getByText(updated,{exact:true}).first()).toBeVisible();
  await expect(page.locator('.admin-toolbar')).toHaveCount(0);
  await anonymous.close();
});

// المرحلة 11: اختبار ثانٍ مستقل بعد دورة المشروع (يعتمد على المالك والمشروع اللذين أنشأهما الأول): الجوال وطلبات العملاء.
test('isolated D1: owner works on mobile and handles an inquiry from arrival to deletion',async({page,browser})=>{
  await mkdir(screenshots,{recursive:true});
  const anonymous=await browser.newContext({baseURL:'http://127.0.0.1:5185'});
  const other=await anonymous.newPage();
  await open(page,'/signin-with-chatgpt?return_to=%2Fadmin%3Flang%3Den');
  await expect(page.locator('.admin-toolbar')).toBeVisible();
  const projects=await (await page.request.get('/api/projects?all=1')).json() as {id:string;slug:string}[];
  const draft=projects.find(project=>project.slug===slug)!;
  expect(draft,'project from the lifecycle test').toBeTruthy();
  await page.setViewportSize({width:390,height:844});
  for(const [path,file] of [['/admin','08-mobile-admin.png'],['/admin/projects/'+draft.id+'/edit','09-mobile-editor.png']]){
    await open(page,path);
    await expect(page.locator('.admin-toolbar, .project-editor')).toBeVisible();
    if(path==='/admin')await expect(page.locator('.admin-project-list h3').first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth),path+' overflow').toBeLessThanOrEqual(1);
    await page.locator('main').screenshot({path:`${screenshots}/${file}`,animations:'disabled'});
  }
  await page.setViewportSize({width:1280,height:800});
  const sent=await other.request.post('/api/inquiries',{multipart:{data:JSON.stringify({name:'Integration Visitor',email:'visitor@example.test',service:'websites',details:'Synthetic request from the isolated integration test.',consent:true,website:''})}});
  expect(sent.status()).toBe(201);
  const {id:inquiry}=await sent.json() as {id:string};
  expect((await other.request.get('/api/inquiries')).status()).toBe(403);
  expect((await other.request.delete('/api/inquiries?id='+inquiry)).status()).toBe(403);
  await open(page,'/admin/inquiries');
  await page.locator('.inquiry-list button',{hasText:'Integration Visitor'}).click();
  await page.getByLabel('Status',{exact:true}).selectOption('closed');
  await page.getByRole('button',{name:'Save changes'}).click();
  await expect(page.locator('.inquiry-list button.selected .status-tag')).toHaveText('Closed');
  await page.locator('main').screenshot({path:`${screenshots}/10-inquiries.png`,animations:'disabled'});
  page.once('dialog',dialog=>dialog.accept());
  await page.getByRole('button',{name:'Delete inquiry'}).click();
  await expect(page.locator('.inquiry-list button',{hasText:'Integration Visitor'})).toHaveCount(0);
  expect(JSON.stringify(await (await page.request.get('/api/inquiries')).json())).not.toContain(inquiry);
  await open(page,'/admin');
  await expect(page.getByRole('link',{name:'Sign out'})).toBeVisible();
  await anonymous.close();
});
