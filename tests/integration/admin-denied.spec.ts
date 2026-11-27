import {test,expect} from '@playwright/test';

// Run only after seeding an unrelated owner in the isolated D1 database.
test('signed-in local user who is not the stored owner is denied',async({page})=>{
  await page.goto('/signin-with-chatgpt?return_to=%2Fadmin%3Flang%3Den');
  await expect(page.getByRole('button',{name:'Enroll my account'})).toBeVisible();
  await expect(page.locator('.admin-toolbar')).toHaveCount(0);
  expect((await page.request.get('/api/projects?all=1')).status()).toBe(403);
  expect((await page.request.post('/api/projects',{data:{slug:'denied-test',title:'Denied',description:'A test only',category:'websites',kind:'client',cover:'/assets/store.webp',published:true}})).status()).toBe(403);
  expect((await page.request.post('/api/admin-enroll')).status()).toBe(403);
  await page.goto('/admin/projects/new?lang=en');
  await expect(page.locator('.project-editor')).toHaveCount(0);
  await page.goto('/signout-with-chatgpt?return_to=%2Fadmin');
  expect((await page.request.get('/api/projects?all=1')).status()).toBe(403);
});
