import {spawnSync} from 'node:child_process';import {existsSync,copyFileSync} from 'node:fs';import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
if(!existsSync('node_modules')){console.error('Run npm ci first.');process.exit(1)}
if(!existsSync('.dev.vars'))copyFileSync('.dev.vars.example','.dev.vars');
const r=spawnSync(process.execPath,['--import','./scripts/sites-env.mjs','./node_modules/wrangler/bin/wrangler.js','d1','migrations','apply','DB','--local','--config','wrangler.local.json','--persist-to','.wrangler/state'],{stdio:'inherit'});if(r.error)throw r.error;if(r.status!==0)process.exit(r.status||1);
console.log('\nLocal database ready. Run npm run dev and open http://localhost:5173.');
