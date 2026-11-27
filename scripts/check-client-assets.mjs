// Verify only generated client dependencies; never silently drop missing manifest entries.
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
const manifest=path.resolve('dist/server/__vite_rsc_assets_manifest.js');
if(!existsSync(manifest))throw Error('Build first: missing RSC asset manifest.');
const {default:assets}=await import(pathToFileURL(manifest).href);
const references=new Set(Object.values(assets.clientReferenceDeps).flatMap(entry=>[...entry.js,...entry.css]));
for(const entry of Object.values(assets.serverResources))for(const url of [...entry.js,...entry.css])references.add(url);
const missing=[...references].filter(url=>!url.startsWith('/_next/')||!existsSync(path.join('dist/client',url.slice(1))));
console.log(JSON.stringify({assets:references.size,missing},null,2));
if(missing.length)process.exitCode=1;
