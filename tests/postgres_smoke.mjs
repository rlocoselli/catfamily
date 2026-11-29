import assert from 'node:assert/strict';
import {randomBytes,randomUUID} from 'node:crypto';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {empty,complete} from '../packages/domain/core.js';
const base=process.env.CATFAMILY_URL||'http://127.0.0.1:8090';
const request=(token,method='GET',data,revision)=>fetch(base+'/api/v1/backup',{method,headers:{...(token?{Authorization:`Bearer ${token}`}:{ }),...(data?{'Content-Type':'application/json','If-Match':String(revision)}:{})},body:data?JSON.stringify(data):undefined});
if(process.argv.includes('--after-restart')){
 const saved=JSON.parse(await readFile('test-results/server-state.json','utf8'));const response=await request(saved.token);assert.equal(response.status,200);assert.deepEqual((await response.json()).snapshot,saved.snapshot);console.log('PASS PostgreSQL/API restart retained committed snapshot');process.exit(0);
}
assert.equal((await fetch(base+'/api/health')).status,200);
assert.equal((await request()).status,401);
const token=randomBytes(32).toString('hex'),other=randomBytes(32).toString('hex');
const snapshot=empty();snapshot.pets.push({id:'p',name:'Miko',breed:'',birth:'',notes:'',archived:false});
snapshot.tasks.push({id:'t',petId:'p',title:'Prescribed care',kind:'medication',repeat:'daily',start:'2026-01-01',end:'',time:'08:00',notes:'As prescribed',archived:false});complete(snapshot,snapshot.tasks[0],'2026-01-01','2026-01-01T08:00:00Z');
const data={requestId:randomUUID(),snapshot};let r=await request(token,'PUT',data,0);assert.equal(r.status,200);assert.equal((await r.json()).revision,1);
r=await request(token,'PUT',data,0);assert.equal(r.status,200);assert.equal((await r.json()).revision,1);
assert.equal((await request(other)).status,404);
assert.equal((await request(token,'PUT',{requestId:randomUUID(),snapshot:{version:0}},1)).status,400);
assert.equal((await request(token,'PUT',{...data,requestId:randomUUID()},0)).status,409);
const concurrent=await Promise.all([request(token,'PUT',{...data,requestId:randomUUID()},1),request(token,'PUT',{...data,requestId:randomUUID()},1)]);assert.deepEqual(concurrent.map(x=>x.status).sort(),[200,409]);
assert.equal((await request(token,'PUT',{...data,snapshot:empty()},0)).status,409);
assert.deepEqual((await (await request(token)).json()).snapshot,snapshot);
await mkdir('test-results',{recursive:true});await writeFile('test-results/server-state.json',JSON.stringify({token,snapshot}),{mode:0o600});console.log('PASS authentication, namespace isolation, validation, idempotency and concurrent writes');
const browser=await chromium.launch({args:['--no-sandbox']});
try{
 const context=await browser.newContext(),page=await context.newPage();const errors=[];let apiRequests=0;page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(r.url().includes('/api/'))apiRequests++;});page.on('dialog',d=>d.accept());
 await page.goto(base+'/apps/web/');await page.getByRole('button',{name:'Cadastrar gato',exact:true}).click();await page.locator('[name=name]').fill('Miko');await page.getByRole('button',{name:'Salvar',exact:true}).click();await page.locator('dialog').waitFor({state:'hidden'});assert.equal(apiRequests,0);
 await page.locator('#nav button').nth(4).click();await page.getByRole('button',{name:'Ativar backup automático',exact:true}).click();await page.locator('#serverBackupStatus').filter({hasText:'Gravado no servidor'}).waitFor();
 const config=await page.evaluate(async()=>{const r=await import('/packages/database/repository.js');return r.backupConfig();});assert(config.enabled&&!config.pending);
 await page.locator('#nav button').nth(0).click();await page.evaluate(()=>navigator.serviceWorker.ready);if(!await page.evaluate(()=>Boolean(navigator.serviceWorker.controller)))await page.reload();await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);await context.setOffline(true);
 await page.getByRole('button',{name:'Peso',exact:true}).click();await page.locator('[name=title]').fill('Pesagem offline');await page.locator('[name=value]').fill('4.2');await page.getByRole('button',{name:'Salvar',exact:true}).click();await page.locator('dialog').waitFor({state:'hidden'});await page.reload();await page.getByText('4,2 kg',{exact:true}).waitFor();
 await context.setOffline(false);await page.evaluate(()=>window.dispatchEvent(new Event('online')));
 await page.waitForFunction(async()=>{const r=await import('/packages/database/repository.js');const c=await r.backupConfig();return c.enabled&&!c.pending&&c.revision>=2;});
 const remote=await (await request(config.token)).json();assert.equal(remote.snapshot.records[0].value,4.2);
 const clean=await browser.newContext(),second=await clean.newPage();second.on('dialog',d=>d.accept());await second.goto(base+'/apps/web/');await second.locator('#nav button').nth(4).click();await second.locator('[name=recoveryKey]').fill(config.token);await second.getByRole('button',{name:'Restaurar do servidor',exact:true}).click();await second.getByRole('heading',{name:'Miko',exact:true}).waitFor();
 await second.getByRole('button',{name:'Desativar envio',exact:true}).click();await second.locator('#serverBackupStatus').filter({hasText:'Somente neste navegador'}).waitFor();assert.equal((await request(config.token)).status,200);assert.deepEqual(errors,[]);await clean.close();await context.close();console.log('PASS opt-in privacy, automatic backup, offline queue/reload, recovery in a new browser and disabling uploads');
}finally{await browser.close();}
