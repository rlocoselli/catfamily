import {build as viteBuild} from 'vite';
import {mkdir,cp,rm,readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
// Preserve URL layout and database origin; the published shell needs no runtime packages.
const output=resolve('dist');
await rm(output,{recursive:true,force:true});await mkdir(output);
for(const path of ['apps/web','packages/domain','packages/database','packages/i18n','packages/ui','packages/sync','packages/auth','packages/analytics','packages/reports','packages/media','packages/family'])await cp(path,resolve(output,path),{recursive:true});
await mkdir(resolve(output,'assets/branding'),{recursive:true});
for(const path of ['water-measured.svg','water-observed.svg','water-fresh.svg','miko.svg','miko-welcome.webp','miko-reports.webp','miko-care.webp','miko-food.webp'])await cp(`assets/branding/${path}`,resolve(output,'assets/branding',path));
await cp('assets/fonts',resolve(output,'assets/fonts'),{recursive:true});
await viteBuild({configFile:false,logLevel:'warn',build:{lib:{entry:resolve('packages/reports/pdf.js'),formats:['es'],fileName:()=> 'pdf.js'},outDir:resolve(output,'packages/reports'),emptyOutDir:false,minify:true}});
await viteBuild({configFile:false,logLevel:'warn',build:{lib:{entry:resolve('packages/native/bridge.ts'),formats:['es'],fileName:()=> 'bridge.js'},outDir:resolve(output,'packages/native'),emptyOutDir:false,minify:true}});
const sw=await readFile(resolve(output,'apps/web/sw.js'),'utf8');
const urls=[...sw.matchAll(/'([^']+)'/g)].map(x=>x[1]).filter(x=>x.startsWith('./')||x.startsWith('../../'));
for(const url of urls){if(url!=='./')await readFile(resolve(output,'apps/web',url));}
await writeFile(resolve(output,'index.html'),'<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=/apps/web/index.html"><title>CatFamily</title><a href="/apps/web/index.html">Abrir CatFamily</a></html>');
console.log('Built dist/ with verified offline shell assets. Preview: python3 -m http.server 8080 --directory dist');
