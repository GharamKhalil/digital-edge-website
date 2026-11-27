// Isolated checkout and D1: never copy user runtime, environment or hosting state.
import {cpSync,mkdirSync,mkdtempSync,readdirSync,symlinkSync,writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import path from 'node:path';
const root=process.cwd();
const base=path.join(root,'reports','phase01');
mkdirSync(base,{recursive:true});
const destination=mkdtempSync(path.join(base,'admin-integration-'));
const excluded=new Set(['.git','.next','.openai','.sites-runtime','.vinext','.wrangler','.aws','.agents','.codex','dist','node_modules','reports','test-results','playwright-report','lint-report.json','wrangler.local.json']);
const include=source=>{const relative=path.relative(root,source);const first=relative.split(path.sep)[0];return !excluded.has(first)&&!(first.startsWith('.env')&&first!=='.env.example')&&!(first.startsWith('.dev.vars')&&first!=='.dev.vars.example')&&!/\.(?:pem|key|p12|pfx)$/i.test(relative)};
for(const entry of readdirSync(root)){const source=path.join(root,entry);if(include(source))cpSync(source,path.join(destination,entry),{recursive:true,filter:include});}
symlinkSync(path.join(root,'node_modules'),path.join(destination,'node_modules'),'junction');
writeFileSync(path.join(destination,'.dev.vars'),'ALLOW_OWNER_BOOTSTRAP=true\n');
writeFileSync(path.join(destination,'.admin-integration-only'),'local integration database only\n');
writeFileSync(path.join(destination,'wrangler.local.json'),JSON.stringify({name:'admin-integration-local',main:'worker/index.ts',compatibility_date:'2026-05-15',compatibility_flags:['nodejs_compat'],d1_databases:[{binding:'DB',database_name:'site-creator-d1',database_id:'00000000-0000-4000-8000-000000000000',migrations_dir:'drizzle'}],r2_buckets:[{binding:'BUCKET',bucket_name:'site-creator-r2'}]},null,2));
const env={...process.env};for(const key of Object.keys(env))if(/^(CLOUDFLARE_API_|CLOUDFLARE_ACCOUNT_|CF_API_|CF_ACCOUNT_|SITES_RUNTIME_ROOT|WRANGLER_LOG_PATH|WRANGLER_REGISTRY_PATH|MINIFLARE_REGISTRY_PATH)/i.test(key))delete env[key];
const r=spawnSync(process.execPath,['--import','./scripts/sites-env.mjs','./node_modules/wrangler/bin/wrangler.js','d1','migrations','apply','DB','--local','--config','wrangler.local.json','--persist-to','.wrangler/state'],{cwd:destination,env,stdio:'inherit',windowsHide:true});
if(r.error)throw r.error;if(r.status!==0)process.exit(r.status??1);
console.log(`ISOLATED_CHECKOUT=${destination}`);
