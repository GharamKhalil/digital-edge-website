// يختبر نسخة جديدة كما يستلمها جهاز آخر: git clone لآخر commit فقط (دون ملفات غير محفوظة أو مستبعدة
// أو أسرار)، ثم يشغل خادم التطوير بقوالب البيئة وحدها. لا يمس قاعدة المستخدم المحلية.
// node_modules يُعاد استخدامه عبر junction لتجنب إعادة التثبيت؛ لذلك لا يختبر `npm ci` نفسه،
// ويشارك ذاكرة Vite المؤقتة (node_modules/.vite) مع المشروع الرئيسي.
//
// رموز الخروج: 0 = نجح التشغيل الأول. 2 = توقف التشغيل الأول البارد ونجح بعد إعادة التشغيل مرة واحدة
// (قيد معروف موثق في docs/RUNTIME-STABILITY-REPORT.md). 1 = فشل التشغيلان.
import {closeSync,existsSync,mkdirSync,openSync,readFileSync,symlinkSync} from 'node:fs';
import path from 'node:path';
import {execFileSync,spawn,spawnSync} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';

const root=process.cwd();
const base=path.join(root,'reports','phase01');mkdirSync(base,{recursive:true});
const destination=path.join(base,`fresh-clone-${Date.now()}`);
execFileSync('git',['clone','--quiet','--no-hardlinks',root,destination],{stdio:'inherit'});
console.log(`Cloned ${execFileSync('git',['-C',destination,'rev-parse','--short','HEAD'],{encoding:'utf8'}).trim()} into ${path.relative(root,destination)}`);
for(const privateFile of ['.dev.vars','.env','.env.local','.openai/hosting.json'])if(existsSync(path.join(destination,privateFile)))throw Error(`${privateFile} must not be tracked in Git`);
symlinkSync(path.join(root,'node_modules'),path.join(destination,'node_modules'),'junction');
const runtime=path.join(destination,'.sites-runtime');

/** Starts the clone's dev server, waits for HTTP 200 on /, then stops the whole process tree it started. */
async function boot(label,budgetMs){
  // Server output goes to a file, not a pipe, so the log survives for inspection.
  const logPath=path.join(destination,`fresh-check-${label}.log`);
  const log=openSync(logPath,'w');
  const child=spawn(process.execPath,['scripts/run-framework.mjs','dev','--port','5185'],{
    cwd:destination,stdio:['ignore',log,log],windowsHide:true,
    env:{...process.env,SITES_RUNTIME_ROOT:runtime,WRANGLER_LOG_PATH:path.join(runtime,'wrangler','logs'),WRANGLER_REGISTRY_PATH:path.join(runtime,'wrangler','dev-registry'),MINIFLARE_REGISTRY_PATH:path.join(runtime,'wrangler','registry')},
  });
  const output=()=>readFileSync(logPath,'utf8');
  const started=Date.now();let ok=false;
  try{
    // A cold clone on Windows can spend minutes scanning dependencies before Vite announces its URL,
    // and the first request then optimizes and compiles (≈30 s measured).
    while(Date.now()<started+budgetMs){
      if(child.exitCode!==null)break;
      if(output().includes('127.0.0.1:5185'))try{const response=await fetch('http://127.0.0.1:5185/',{signal:AbortSignal.timeout(120000)});if(response.status===200){ok=true;break}}catch{}
      await delay(1000);
    }
  }finally{
    // Stop only the process tree this script started (Vite, Wrangler and workerd).
    if(process.platform==='win32')spawnSync('taskkill',['/pid',String(child.pid),'/T','/F'],{stdio:'ignore'});else child.kill();
    closeSync(log);
  }
  const seconds=Math.round((Date.now()-started)/1000);
  console.log(`${label}: ${ok?'HTTP 200':'no HTTP 200'} after ${seconds}s (log: ${path.relative(root,logPath)})`);
  if(!ok)console.log(output().split('\n').filter(line=>line.trim()).slice(-8).join('\n'));
  return ok;
}

if(await boot('first-start',6*60_000)){
  console.log('PASS: fresh clone (no local env or hosting files) served the home page on its first start.');
}else{
  await delay(3000);
  if(await boot('restart',6*60_000)){
    console.log('PASS WITH DOCUMENTED LIMITATION: the first cold start stalled; the restarted server served the home page.');
    process.exitCode=2;
  }else{
    console.error('FAIL: the fresh clone did not serve the home page, even after a restart.');
    process.exitCode=1;
  }
}
