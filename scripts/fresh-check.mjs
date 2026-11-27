// نسخة محلية معزولة لاختبار غياب إعداد الاستضافة؛ لا تمس قاعدة المستخدم.
import {cpSync,existsSync,mkdirSync,readdirSync,symlinkSync} from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';

const root=process.cwd();
const destination=path.join(root,'reports','phase01',`fresh-${Date.now()}`);
const excluded=new Set(['.git','.next','.openai','.sites-runtime','.vinext','.wrangler','.aws','.agents','.codex','dist','node_modules','reports','test-results','playwright-report','lint-report.json']);
mkdirSync(destination,{recursive:true});
const include=source=>{
  const relative=path.relative(root,source);
  if(!relative)return true;
  const first=relative.split(path.sep)[0];
  if(excluded.has(first))return false;
  if((first.startsWith('.env')&&first!=='.env.example')||(first.startsWith('.dev.vars')&&first!=='.dev.vars.example'))return false;
  if(/\.(?:pem|key|p12|pfx)$/i.test(relative))return false;
  return true;
};
for(const entry of readdirSync(root)){
  const source=path.join(root,entry);
  if(include(source))cpSync(source,path.join(destination,entry),{recursive:true,filter:include});
}
symlinkSync(path.join(root,'node_modules'),path.join(destination,'node_modules'),'junction');
if(existsSync(path.join(destination,'.openai','hosting.json')))throw Error('Local hosting config must be absent in the fresh copy');
const runtime=path.join(destination,'.sites-runtime');
const child=spawn(process.execPath,['scripts/run-framework.mjs','dev','--port','5185'],{
  cwd:destination,stdio:['ignore','pipe','pipe'],windowsHide:true,
  env:{...process.env,SITES_RUNTIME_ROOT:runtime,WRANGLER_LOG_PATH:path.join(runtime,'wrangler','logs'),WRANGLER_REGISTRY_PATH:path.join(runtime,'wrangler','dev-registry'),MINIFLARE_REGISTRY_PATH:path.join(runtime,'wrangler','registry')},
});
let ok=false;
let output='';
child.stdout.on('data',chunk=>{output+=String(chunk)});
child.stderr.on('data',chunk=>{output+=String(chunk)});
try{
  for(let attempt=0;attempt<90;attempt++){
    if(child.exitCode!==null)break;
    if(output.includes('127.0.0.1:5185'))try{const response=await fetch('http://127.0.0.1:5185/',{signal:AbortSignal.timeout(3000)});if(response.status===200){ok=true;break}}catch{}
    await delay(1000);
  }
}finally{child.kill()}
if(!ok){console.error('Fresh-copy local server failed to return HTTP 200 on port 5185.');process.exitCode=1}
else console.log('Fresh copy without .openai/hosting.json returned HTTP 200 on port 5185; dependencies were reused through a local junction.');
