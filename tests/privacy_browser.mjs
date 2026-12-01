import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const port=8781,origin='http://127.0.0.1:'+port,app=origin+'/apps/web/';
const server=spawn('python3',['-m','http.server',String(port),'--bind','127.0.0.1','--directory',process.env.CATFAMILY_WEB_ROOT||'.'],{stdio:'ignore'});let browser;
try{
 for(let i=0;i<50;i++){try{if((await fetch(app)).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({args:['--no-sandbox']});
 const context=await browser.newContext({viewport:{width:360,height:780}}),page=await context.newPage(),errors=[],external=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(!r.url().startsWith(origin))external.push(r.url());});
 await page.goto(app);await page.locator('#nav button').nth(4).click();
 const locales=['pt-BR','fr','en','es','it','de'];
 for(const lang of locales){
  await page.locator('#lang').selectOption(lang);await page.waitForFunction(l=>document.documentElement.lang===l,lang);
  const suffix=lang==='pt-BR'?'':'-'+lang;
  await page.locator('#main a.privacy-link').click();await page.waitForURL(app+'privacy'+suffix+'.html');
  assert.equal(await page.locator('html').getAttribute('lang'),lang);
  assert.equal(await page.locator('main section').count(),12);
  await page.locator('a[href="mailto:admin@audeladedonnees.fr"]').waitFor();
  assert.equal(await page.locator('script').count(),0);
  await page.locator('summary').click();assert.equal(await page.locator('details[open] ol a').count(),12);
  for(const size of [{width:320,height:780},{width:360,height:780},{width:780,height:360},{width:1280,height:800}]){
   await page.setViewportSize(size);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Privacy overflow '+lang+' '+size.width);
  }
  await page.emulateMedia({colorScheme:'dark'});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.emulateMedia({colorScheme:'light'});
  await page.setViewportSize({width:360,height:780});
  if(lang==='pt-BR'){await mkdir('test-results',{recursive:true});await page.screenshot({path:'test-results/privacy-mobile.png'});}
  await page.locator('header a').click();await page.locator('#nav button').nth(4).click();
 }
 // The public notice must remain readable without JavaScript as well.
 const noJS=await browser.newContext({javaScriptEnabled:false,viewport:{width:360,height:780}}),reader=await noJS.newPage();
 await reader.goto(app+'privacy.html');await reader.getByRole('heading',{name:'Política de Privacidade',exact:true}).waitFor();assert.equal(await reader.locator('main section').count(),12);await noJS.close();
 // Confirm worker packaging, policy navigation and return to app entirely offline.
 await page.evaluate(()=>navigator.serviceWorker.ready);if(!await page.evaluate(()=>Boolean(navigator.serviceWorker.controller)))await page.reload();await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);
 await context.setOffline(true);
 for(const lang of locales){const suffix=lang==='pt-BR'?'':'-'+lang;await page.goto(app+'privacy'+suffix+'.html');assert.equal(await page.locator('main section').count(),12);}
 await page.locator('header a').click();await page.locator('#nav button').nth(4).click();await page.locator('a.privacy-link').waitFor();
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log('PASS six privacy editions, public/no-JS access, localized profile links, mobile/landscape/dark layout, offline return and zero external requests');
 await context.close();
}finally{await browser?.close();server.kill();}
