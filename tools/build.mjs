import {mkdir,cp,rm,readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
// Preserve URL layout and database origin; the published shell needs no runtime packages.
const output=resolve('dist');
await rm(output,{recursive:true,force:true});await mkdir(output);
for(const path of ['apps/web','packages/domain','packages/database','packages/i18n','packages/ui','packages/sync','packages/auth','packages/analytics','packages/reports','packages/media'])await cp(path,resolve(output,path),{recursive:true});
await mkdir(resolve(output,'assets/branding'),{recursive:true});
for(const path of ['miko.svg','miko-welcome.webp','miko-reports.webp','miko-care.webp','miko-food.webp'])await cp(`assets/branding/${path}`,resolve(output,'assets/branding',path));
const sw=await readFile(resolve(output,'apps/web/sw.js'),'utf8');
const urls=[...sw.matchAll(/'([^']+)'/g)].map(x=>x[1]).filter(x=>x.startsWith('./')||x.startsWith('../../'));
for(const url of urls){if(url!=='./')await readFile(resolve(output,'apps/web',url));}
await writeFile(resolve(output,'index.html'),'<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=apps/web/"><title>CatFamily</title><a href="apps/web/">Abrir CatFamily</a></html>');
console.log('Built dist/ with verified offline shell assets. Preview: python3 -m http.server 8080 --directory dist');
