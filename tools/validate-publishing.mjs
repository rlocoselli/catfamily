import {readFile,readdir,writeFile,copyFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const root='publishing/google-play',listings=JSON.parse(await readFile(root+'/listings.json','utf8'));
function imageInfo(b){
 if(b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))return {format:'png',width:b.readUInt32BE(16),height:b.readUInt32BE(20),depth:b[24],colorType:b[25]};
 assert(b[0]===255&&b[1]===216&&b.at(-2)===255&&b.at(-1)===217,'Invalid/incomplete JPEG');let offset=2;
 while(offset<b.length){assert.equal(b[offset],255);while(b[offset]===255)offset++;const marker=b[offset++];if(marker===0xd9||marker===0xda)break;const size=b.readUInt16BE(offset);if([0xc0,0xc1,0xc2].includes(marker))return {format:'jpeg',height:b.readUInt16BE(offset+3),width:b.readUInt16BE(offset+5)};offset+=size;}
 throw Error('JPEG dimensions missing');
}
const checks=[];
for(const[locale,entry]of Object.entries(listings)){
 const dir=`${root}/fastlane/metadata/android/${locale}`,images=dir+'/images';
 for(const[file,key,max]of [['title.txt','title',30],['short_description.txt','short',80],['full_description.txt','full',4000]]){const text=(await readFile(dir+'/'+file,'utf8')).trimEnd();assert.equal(text,entry[key]);assert([...text].length>0&&[...text].length<=max,locale+'/'+file);assert(!text.includes('[PREENCHER')&&!text.includes('[PUBLIC'),'Unfinished listing text');}
 const changes=(await readFile(dir+'/changelogs/3.txt','utf8')).trimEnd();assert([...changes].length<=500);
 const icon=await readFile(images+'/icon.png'),i=imageInfo(icon);assert.deepEqual([i.width,i.height,i.depth,i.colorType],[512,512,8,6]);assert(icon.length<=1024*1024);
 const feature=await readFile(images+'/featureGraphic.jpg'),f=imageInfo(feature);assert.deepEqual([f.width,f.height,f.format],[1024,500,'jpeg']);
 const screenshots=(await readdir(images+'/phoneScreenshots')).filter(x=>x.endsWith('.jpg')).sort();assert(screenshots.length>=2&&screenshots.length<=8);const alt=JSON.parse(await readFile(dir+'/image-alt-text.json','utf8'));
 for(const name of screenshots){const b=await readFile(images+'/phoneScreenshots/'+name),info=imageInfo(b);assert.deepEqual([info.width,info.height],[1080,1920]);assert(b.length>1000&&b.length<=8*1024*1024);assert(typeof alt.screenshots[name]==='string'&&alt.screenshots[name].length>0);}
 checks.push({locale,titleCharacters:[...entry.title].length,shortCharacters:[...entry.short].length,fullCharacters:[...entry.full].length,screenshots:screenshots.length,icon:'512x512 PNG RGBA',feature:'1024x500 JPEG',phone:'1080x1920 JPEG'});
}
const provenance=JSON.parse(await readFile(root+'/CAPTURE-PROVENANCE.json','utf8'));assert.equal(provenance.locales.length,6);assert.equal(provenance.physicalDeviceValidated,false);
await copyFile('docs/GOOGLE-LOGIN.md',root+'/GOOGLE-LOGIN-SETUP.md');
const e=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
await writeFile(root+'/store-preview.html',`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>CatFamily · Google Play handoff</title><style>body{background:#faf7f2;color:#273f34;font:16px/1.6 system-ui;margin:24px auto;padding:0 20px;max-width:1180px}h1{letter-spacing:-1px}h2{margin-top:36px}.notice{background:#e9efdf;border-radius:20px;padding:20px}.banner{width:100%;max-width:1024px;border-radius:22px}.screens{display:flex;gap:16px;overflow:auto;padding:10px 0 25px}.screens img{width:190px;height:auto;border:1px solid #dce5d4;border-radius:16px}pre{white-space:pre-wrap;font:inherit}a{color:#24594b}.icon{width:80px;height:80px}summary{cursor:pointer;min-height:44px}section{border-top:1px solid #dce5d4;padding-top:16px;margin-top:36px}</style><h1><img class="icon" src="artwork/icon-512.png" alt=""> CatFamily · Google Play</h1><p class="notice">Materiais para revisão, sem upload automático. Capturas reais da UI no navegador com dados fictícios; compare com a versão Android assinada antes de publicar. Consulte RELEASE-AUDIT.json para assinatura e envio; revisão da política e testes de aparelho ainda estão pendentes.</p><p><a href="README.md">Guia</a> · <a href="PUBLISHING-CHECKLIST.md">Etapas do titular</a> · <a href="DATA-SAFETY-REVIEW.md">Revisão de dados</a></p>${Object.entries(listings).map(([locale,l])=>`<section><h2>${e(locale)} · ${e(l.title)}</h2><p>${e(l.short)}</p><img class="banner" src="fastlane/metadata/android/${locale}/images/featureGraphic.jpg" alt="${e(l.tagline)}"><div class="screens">${['01-home','02-care','03-statistics','04-calendar','05-photos','06-reports','07-finances'].map(n=>`<a href="fastlane/metadata/android/${locale}/images/phoneScreenshots/${n}.jpg"><img src="fastlane/metadata/android/${locale}/images/phoneScreenshots/${n}.jpg" alt="${e(n)}"></a>`).join('')}</div><details><summary>Descrição completa / Full description</summary><pre>${e(l.full)}</pre></details></section>`).join('')}</html>`);
const files=[];
async function walk(path=''){for(const e of await readdir(root+'/'+path,{withFileTypes:true})){const name=path?path+'/'+e.name:e.name;if(e.isDirectory())await walk(name);else if(!['ASSET-MANIFEST.json','VALIDATION.json'].includes(name)){assert(!/\.env|\.keystore$|\.jks$|\.p12$|signing\.json$|credentials\.json$/.test(name),'Private file in bundle');const b=await readFile(root+'/'+name);files.push({path:name,bytes:b.length,sha256:createHash('sha256').update(b).digest('hex')});}}}
await walk();files.sort((a,b)=>a.path.localeCompare(b.path));await writeFile(root+'/ASSET-MANIFEST.json',JSON.stringify({generatedAt:new Date().toISOString(),files},null,2)+'\n');
const owner=JSON.parse(await readFile(root+'/OWNER-INPUTS.json','utf8'));
const audit=JSON.parse(await readFile(root+'/RELEASE-AUDIT.json','utf8'));
const remaining=[];
if(!owner.registeredLegalNameConfirmed)remaining.push('Confirm publisher legal identity/address for final privacy review');
if(audit.publicPrivacyPolicyDraft)remaining.push('Review the public privacy draft and retention/legal details');
if(!audit.signed)remaining.push('Sign release AAB with an owner-controlled upload key');
if(!audit.physicalDeviceValidated)remaining.push('Validate installation and actual Android device behavior');
if(audit.submittedForReview)remaining.push('Await Google quick checks/review decision');
const result={assetPackageValid:true,readyToPublish:false,validatedAt:new Date().toISOString(),checks,files:files.length,bytes:files.reduce((sum,f)=>sum+f.bytes,0),sourceCapture:'Actual UI, browser candidate screenshots; synthetic fixtures',remaining,submission:{submittedForReview:Boolean(audit.submittedForReview),publiclyPublished:Boolean(audit.publiclyPublished),targetedCountriesRegions:audit.targetedCountriesRegions||0},googleWebLogin:{domain:owner.website,clientIdConfigured:false,nativeGoogleLoginIncluded:false}};
await writeFile(root+'/VALIDATION.json',JSON.stringify(result,null,2)+'\n');console.log(`Validated six listings, ${checks.reduce((n,c)=>n+c.screenshots,0)} screenshots, six feature graphics and icons. Submission status and remaining QA/legal review are recorded in VALIDATION.json.`);
