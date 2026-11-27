import {test,expect} from '@playwright/test';
import {readFile,realpath,writeFile} from 'node:fs/promises';
import path from 'node:path';

test('development HMR retains interactivity',async({page,browserName})=>{
  test.skip(browserName!=='webkit');
  const supplied=process.env.RUNTIME_HMR_FILE;
  if(!supplied)throw Error('RUNTIME_HMR_FILE must name the isolated copy CSS.');
  const file=await realpath(supplied),base=await realpath(path.join(process.cwd(),'reports','phase01'));
  const rel=path.relative(base,file);
  if(rel.startsWith('..')||path.isAbsolute(rel)||!/^admin-integration-[^/\\]+[/\\]features[/\\]portfolio[/\\]Portfolio\.css$/.test(rel))throw Error('Refusing non-isolated HMR target.');
  const original=await readFile(file,'utf8');const marker='/* isolated-runtime-hmr-probe */';
  if(original.includes(marker))throw Error('Probe marker already present.');
  const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
  try{
    await page.goto('/?lang=en',{waitUntil:'load'});
    await expect(async()=>{const root=page.locator('html'),before=await root.getAttribute('data-theme');await page.locator('.theme-toggle').click();await expect(root).not.toHaveAttribute('data-theme',before??'',{timeout:2000})}).toPass({timeout:30000});
    await writeFile(file,original+'\n'+marker+'\n');
    await page.waitForTimeout(2000);
    await expect(page.locator('.pf-showcase-card')).toHaveCount(3);
    const before=await page.locator('html').getAttribute('data-theme');await page.locator('.theme-toggle').click();
    await expect(page.locator('html')).not.toHaveAttribute('data-theme',before??'');
    expect(errors).toEqual([]);
  }finally{await writeFile(file,original);}
});
