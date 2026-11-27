import {expect,type Page} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';

// أداة مشتركة لاختبارات التشغيل: تسجل كل خطأ مع المستند الذي صدر منه، وهل كان المستند يغادر
// (بدأ المتصفح استبداله بتحميل صفحة جديدة) أم كان معروضًا للمستخدم.
// الخطأ في مستند معروض = خلل حقيقي يُفشل الاختبار. الإلغاء الصادر من مستند يغادر = متوقع ويُسجل فقط.
// التفاصيل والأدلة: docs/RUNTIME-STABILITY-REPORT.md

export type InPageReport={doc:string;url:string;leaving:boolean;kind:string;message:string};
export type RuntimeEvent={step:string;type:string;detail:string;inPage?:InPageReport};

// Runs in every document before the app's own scripts.
export function instrumentDocument(){
  const doc=Math.random().toString(36).slice(2,8);
  let leaving=false;
  const markLeaving=()=>{leaving=true};
  addEventListener('beforeunload',markLeaving);
  addEventListener('pagehide',markLeaving);
  const report=(kind:string,message:unknown)=>console.log('RUNTIME_REPORT '+JSON.stringify({doc,url:location.pathname+location.search,leaving,kind,message:String(message).slice(0,300)}));
  addEventListener('error',event=>report('error',event.message||event.error));
  addEventListener('unhandledrejection',(event:PromiseRejectionEvent)=>{const reason=event.reason as {message?:string}|undefined;report('unhandledrejection',reason?.message??reason)});
  // Errors caught by React error boundaries never reach window.onerror; they are logged with console.error.
  const consoleError=console.error.bind(console);
  console.error=(...args:unknown[])=>{report('console.error',args.map(String).join(' '));consoleError(...args)};
}

// WebKit itself logs these when it cancels a load that belongs to a document being replaced.
// Playwright's WebKit driver reports such JavaScript-sourced console messages as page errors.
export const WEBKIT_CANCELLATION=/Fetch API cannot load .* due to access control checks|Importing a module script failed|Load failed/;

export function recordRuntimeEvents(page:Page){
  const events:RuntimeEvent[]=[];const state={step:'initial'};
  page.on('pageerror',error=>events.push({step:state.step,type:'pageerror',detail:(error.stack||error.message).slice(0,400)}));
  page.on('console',message=>{
    const text=message.text();
    if(text.startsWith('RUNTIME_REPORT '))events.push({step:state.step,type:'in-page',detail:text,inPage:JSON.parse(text.slice(15)) as InPageReport});
    else if(message.type()==='error')events.push({step:state.step,type:'console-error',detail:text.slice(0,400)});
  });
  page.on('requestfailed',request=>{if(['script','fetch','xhr'].includes(request.resourceType()))events.push({step:state.step,type:'request-cancelled',detail:`${request.resourceType()} ${request.url()} ${request.failure()?.errorText??''}`})});
  page.on('response',response=>{if(response.request().resourceType()==='script'&&response.status()>=400)events.push({step:state.step,type:'script-http-error',detail:`${response.status()} ${response.url()}`})});
  return {events,state};
}

/** The page is hydrated and its client code responds (the theme toggle changes the document). */
export async function expectInteractive(page:Page){
  await expect(page.locator('main')).toBeVisible();
  await expect(async()=>{
    const html=page.locator('html'),before=await html.getAttribute('data-theme');
    await page.locator('.theme-toggle').click();
    await expect(html).not.toHaveAttribute('data-theme',before??'',{timeout:2000});
  }).toPass({timeout:30000});
}

export async function saveRuntimeEvents(name:string,browserName:string,events:RuntimeEvent[]){
  await mkdir('reports/phase01/runtime',{recursive:true});
  await writeFile(`reports/phase01/runtime/${name}-${browserName}-${process.env.RUNTIME_MODE||'dev'}.json`,JSON.stringify(events,null,2));
}

/**
 * Fails on anything that is not an expected cancellation from an outgoing document:
 * - any error, rejection or console.error raised while a document was still active;
 * - a script that answered with an HTTP error (a missing or broken asset);
 * - a page error that no outgoing document explains and that is not a WebKit cancellation notice;
 * - any page error at all during the listed strict steps (pages the test has already settled on).
 */
export function expectOnlyOutgoingCancellations(events:RuntimeEvent[],strictSteps:(step:string)=>boolean=()=>false){
  const reports=events.filter(event=>event.type==='in-page');
  expect(reports.filter(event=>!event.inPage?.leaving),'errors raised in an active document').toEqual([]);
  expect(events.filter(event=>event.type==='script-http-error'),'scripts answered with an HTTP error').toEqual([]);
  const leavingMessages=reports.map(event=>event.inPage?.message??'');
  const firstLine=(detail:string)=>detail.split('\n')[0].replace(/^Unhandled Promise Rejection: /,'');
  const unexplained=events.filter(event=>event.type==='pageerror'&&!WEBKIT_CANCELLATION.test(event.detail)&&!leavingMessages.some(message=>message.includes(firstLine(event.detail))));
  expect(unexplained,'page errors that are not outgoing-document cancellations').toEqual([]);
  expect(events.filter(event=>strictSteps(event.step)&&['pageerror','in-page'].includes(event.type)),'errors on a settled page').toEqual([]);
}

/** For flows that never replace the document: nothing may be reported at all. */
export function expectNoErrors(events:RuntimeEvent[]){
  expect(events.filter(event=>['pageerror','in-page','script-http-error'].includes(event.type))).toEqual([]);
}
