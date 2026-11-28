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
  await page.screenshot({path:`${screenshots}/01-admin.png`,fullPage:true,animations:'disabled'});

  await open(page,'/admin/projects/new');
  await expect(page.locator('.project-editor')).toBeVisible();
  await page.screenshot({path:`${screenshots}/02-editor.png`,fullPage:true,animations:'disabled'});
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
  await page.getByLabel('Published').check();await save();
  await open(other,'/work');await expect(other.getByText(name,{exact:true})).toBeVisible();
  await other.screenshot({path:`${screenshots}/03-published-work.png`,fullPage:true,animations:'disabled'});
  await open(other,'/services/websites');await expect(other.getByText(name,{exact:true})).toBeVisible();
  await other.screenshot({path:`${screenshots}/04-service.png`,fullPage:true,animations:'disabled'});
  await gallery(other,'websites',true,name);
  await other.locator('.pf-showcase').screenshot({path:`${screenshots}/05-live-gallery.png`,animations:'disabled'});
  await open(other,'/work/'+slug);await expect(other.getByRole('heading',{name,exact:true})).toBeVisible();
  expect((await other.request.get(mediaUrl)).status()).toBe(200);
  await other.screenshot({path:`${screenshots}/06-project-detail.png`,fullPage:true,animations:'disabled'});

  await open(page,'/admin/projects/'+draft.id+'/edit');
  await expect(page.getByLabel('English title')).toHaveValue(name);
  await page.getByLabel('Arabic title').fill(updated);await page.getByLabel('English title').fill(updated);await save();
  for(const path of ['/work','/services/websites','/work/'+slug]){await open(other,path);await expect(other.getByText(updated,{exact:true}).first()).toBeVisible();}
  await gallery(other,'websites',true,updated);
  await page.getByLabel('Related service').selectOption('ecommerce');await save();
  await open(other,'/services/websites');await expect(other.getByText(updated,{exact:true})).toHaveCount(0);
  await open(other,'/services/ecommerce');await expect(other.getByText(updated,{exact:true})).toBeVisible();
  await gallery(other,'websites',false);await gallery(other,'ecommerce',true);
  await page.getByLabel('Archived', {exact:false}).check();await save();
  expect(JSON.stringify(await (await other.request.get('/api/projects')).json())).not.toContain(slug);
  expect((await other.goto('/work/'+slug))?.status()).toBe(404);
  await open(other,'/services/ecommerce');await expect(other.getByText(updated,{exact:true})).toHaveCount(0);
  await gallery(other,'ecommerce',false);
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
