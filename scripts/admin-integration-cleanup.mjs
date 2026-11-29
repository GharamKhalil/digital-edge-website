// Only touches explicitly marked integration copies; never a project or remote database.
import {existsSync,readFileSync,realpathSync,writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import path from 'node:path';
const root=process.cwd();
const base=realpathSync(path.join(root,'reports','phase01'));
if(!process.argv[2])throw Error('Pass the isolated checkout path.');
const target=realpathSync(process.argv[2]);
const relative=path.relative(base,target);
if(relative.startsWith('..')||path.isAbsolute(relative)||relative.includes(path.sep)||!relative.startsWith('admin-integration-'))throw Error('Refusing path outside the integration copies.');
if(readFileSync(path.join(target,'.admin-integration-only'),'utf8')!=='local integration database only\n')throw Error('Missing isolation marker.');
const config=JSON.parse(readFileSync(path.join(target,'wrangler.local.json'),'utf8'));
if(config.name!=='admin-integration-local'||config.d1_databases?.[0]?.database_id!=='00000000-0000-4000-8000-000000000000'||existsSync(path.join(target,'.openai')))throw Error('Unexpected configuration.');
const env={...process.env};for(const key of Object.keys(env))if(/^(CLOUDFLARE_API_|CLOUDFLARE_ACCOUNT_|CF_API_|CF_ACCOUNT_|SITES_RUNTIME_ROOT|WRANGLER_LOG_PATH|WRANGLER_REGISTRY_PATH|MINIFLARE_REGISTRY_PATH)/i.test(key))delete env[key];
function wrangler(args){const result=spawnSync(process.execPath,['--import','./scripts/sites-env.mjs','./node_modules/wrangler/bin/wrangler.js',...args,'--local','--config','wrangler.local.json','--persist-to','.wrangler/state'],{cwd:target,env,stdio:'inherit',windowsHide:true});if(result.error)throw result.error;if(result.status!==0)throw Error('Local cleanup failed.');}
wrangler(['d1','execute','DB','--command',"DELETE FROM projects WHERE slug = 'isolated-admin-integration'; DELETE FROM admins WHERE user_id IN ('local_seedy', 'isolated_other_owner')"]);
const mediaFile=path.join(root,'reports','phase01','admin-integration-screens','test-media-key.txt');
if(existsSync(mediaFile)){const key=readFileSync(mediaFile,'utf8').trim();if(!/^projects\/(?:[0-9a-f]{64}|[0-9a-f-]{36})$/.test(key))throw Error('Invalid test media key.');wrangler(['r2','object','delete',`site-creator-r2/${key}`]);}
writeFileSync(path.join(target,'.dev.vars'),'ALLOW_OWNER_BOOTSTRAP=false\n');
console.log('Isolated test records cleaned and owner bootstrap disabled.');
