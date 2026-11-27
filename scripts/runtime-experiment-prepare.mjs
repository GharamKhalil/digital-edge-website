// Copy the current working tree without private runtime state or shared dependencies.
import {cpSync,mkdirSync,mkdtempSync,readdirSync,writeFileSync} from 'node:fs';
import path from 'node:path';
const kind=process.argv[2];if(!['vinext','next'].includes(kind))throw Error('Specify vinext or next.');
const root=process.cwd(),base=path.join(root,'reports','phase01');mkdirSync(base,{recursive:true});
const target=mkdtempSync(path.join(base,`runtime-${kind}-`));
const excluded=new Set(['.git','.next','.openai','.sites-runtime','.vinext','.wrangler','.aws','.agents','.codex','dist','node_modules','reports','test-results','playwright-report','lint-report.json','wrangler.local.json']);
const include=source=>{const relative=path.relative(root,source),first=relative.split(path.sep)[0];return !excluded.has(first)&&!(first.startsWith('.env')&&first!=='.env.example')&&!(first.startsWith('.dev.vars')&&first!=='.dev.vars.example')&&!/\.(pem|key|p12|pfx)$/i.test(relative)};
for(const entry of readdirSync(root)){const source=path.join(root,entry);if(include(source))cpSync(source,path.join(target,entry),{recursive:true,filter:include});}
writeFileSync(path.join(target,'.dev.vars'),'ALLOW_OWNER_BOOTSTRAP=false\n');
writeFileSync(path.join(target,'wrangler.local.json'),JSON.stringify({name:`runtime-${kind}-isolated`,main:'worker/index.ts',compatibility_date:'2026-05-15',compatibility_flags:['nodejs_compat'],d1_databases:[{binding:'DB',database_name:'site-creator-d1',database_id:'00000000-0000-4000-8000-000000000000',migrations_dir:'drizzle'}],r2_buckets:[{binding:'BUCKET',bucket_name:'site-creator-r2'}]},null,2));
console.log(`EXPERIMENT_CHECKOUT=${target}`);
