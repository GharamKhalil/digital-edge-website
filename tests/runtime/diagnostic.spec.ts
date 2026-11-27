import {test,expect} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';

test('record navigation, errors and module network events',async({page,browserName})=>{
  const events:unknown[]=[];
  let step='initial';
  await page.addInitScript(()=>{
    window.addEventListener('unhandledrejection',event=>console.log('RUNTIME_UNHANDLED_REJECTION',String(event.reason),event.reason?.stack||''));
    window.addEventListener('error',event=>console.log('RUNTIME_WINDOW_ERROR',String(event.message),event.filename||'',String(event.lineno||'')));
  });
  page.on('pageerror',error=>events.push({step,type:'pageerror',message:error.message,stack:error.stack}));
  page.on('console',message=>{if(message.type()==='error'||message.text().startsWith('RUNTIME_'))events.push({step,type:'console',level:message.type(),text:message.text(),location:message.location()});});
  page.on('requestfailed',request=>events.push({step,type:'requestfailed',url:request.url(),resource:request.resourceType(),failure:request.failure()?.errorText}));
  page.on('response',response=>{if(response.status()>=400)events.push({step,type:'http-error',url:response.url(),status:response.status(),resource:response.request().resourceType()});});
  const routes=['/services?lang=en','/services/websites?lang=en','/work?lang=en','/work/concepts/smile-clinic?lang=en','/work/samples/commerce-studio?lang=en','/faq?lang=en','/contact?lang=en','/project-builder?lang=en','/admin/login?lang=en'];
  try{
    for(let round=1;round<=3;round++)for(const route of routes){
      step=`rapid-${round}-${route}`;
      expect((await page.goto(route,{waitUntil:'domcontentloaded'}))?.status()).toBe(200);
      await expect(page.locator('main')).toBeVisible();
    }
    step='settled-final';await page.goto('/?lang=en',{waitUntil:'load'});await page.waitForTimeout(3000);
  }finally{
    await mkdir('reports/phase01/runtime',{recursive:true});
    await writeFile(`reports/phase01/runtime/diagnostic-${browserName}-${process.env.RUNTIME_MODE||'dev'}.json`,JSON.stringify(events,null,2));
  }
  expect(events.filter((event):event is {type:string}=>typeof event==='object'&&event!==null&&'type' in event&&event.type==='pageerror')).toEqual([]);
});
