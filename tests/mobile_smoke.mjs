import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
const port=8766,url=`http://127.0.0.1:${port}/apps/web/`;
const server=spawn('python3',['-m','http.server',String(port),'--bind','127.0.0.1','--directory',process.env.CATFAMILY_WEB_ROOT||'.'],{stdio:'ignore'});
let browser;
try{
 for(let i=0;i<50;i++){try{if((await fetch(url)).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({args:['--no-sandbox']});
 const context=await browser.newContext({viewport:{width:390,height:844},acceptDownloads:true});
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 await page.goto(url);await page.getByRole('button',{name:'Cadastrar gato',exact:true}).waitFor();
 await mkdir('test-results',{recursive:true});await page.screenshot({path:'test-results/mobile-welcome.png',fullPage:true});
 await page.getByRole('button',{name:'Cadastrar gato',exact:true}).click();await page.locator('[name=name]').fill('Miko');await page.locator('[name=breed]').fill('Europeu');await page.getByRole('button',{name:'Salvar',exact:true}).click();await page.locator('dialog').waitFor({state:'hidden'});
 await page.getByRole('heading',{name:'Miko',exact:true}).waitFor();
 await page.locator('.local-insights [data-insight=start]').waitFor();await page.locator('.local-insights summary').first().click();await page.locator('.local-insights details[open]').getByText('Nenhum registro até agora',{exact:false}).waitFor();
 await page.getByRole('button',{name:'Contar sobre o dia',exact:true}).click();await page.locator('#nav button').nth(0).click();
 await page.getByRole('button',{name:'Peso',exact:true}).click();await page.locator('[name=title]').fill('Pesagem');await page.locator('[name=value]').fill('4.2');await page.getByRole('button',{name:'Salvar',exact:true}).click();await page.locator('dialog').waitFor({state:'hidden'});
 await page.getByText('4,2 kg',{exact:true}).waitFor();
 // Suggested labels never copy quantities, notes or prescriptions and never save without confirmation.
 await page.getByRole('button',{name:'Alimentação',exact:true}).click();
 await page.locator('.suggestion-chip').filter({hasText:'Ração úmida'}).click();
 assert.equal(await page.locator('[name=title]').inputValue(),'Ração úmida');
 await page.locator('[name=value]').fill('65');await page.locator('[name=notes]').fill('Private observation');
 await page.locator('.quick-notes button').filter({hasText:'Comeu uma parte'}).click();assert.equal(await page.locator('[name=notes]').inputValue(),'Private observation\nComeu uma parte');assert(await page.locator('.quick-notes button').filter({hasText:'Comeu uma parte'}).isDisabled());
 assert(await page.evaluate(()=>!['INPUT','TEXTAREA'].includes(document.activeElement?.tagName)));
 await page.locator('[name=notes]').fill('Private observation');await page.locator('[name=title]').fill('Refeição da Miko');
 await page.locator('#save').click();await page.locator('dialog').waitFor({state:'hidden'});
 await page.getByRole('button',{name:'Alimentação',exact:true}).click();
 assert.equal(await page.locator('[name=value]').inputValue(),'');assert.equal(await page.locator('[name=notes]').inputValue(),'');
 await page.getByText('Usados antes',{exact:true}).click();await page.locator('.suggestion-chip').filter({hasText:'Refeição da Miko'}).click();assert.equal(await page.locator('[name=title]').inputValue(),'Refeição da Miko');assert(await page.evaluate(()=>document.activeElement?.tagName==='BUTTON'));

 await page.locator('.suggestion-chip').filter({hasText:'Ração úmida'}).click();
 await page.locator('[name=value]').fill('65');await page.locator('[name=type]').selectOption('water');
 assert.equal(await page.locator('[name=value]').inputValue(),'');assert.equal(await page.locator('[name=title]').inputValue(),'Ração úmida');
 await page.locator('[name=date]').fill('2025-01-01T10:00');await page.locator('.entry-now').click();
 assert.notEqual(await page.locator('[name=date]').inputValue(),'2025-01-01T10:00');
 await page.locator('#cancel').click();
 await page.getByRole('button',{name:'Peso',exact:true}).click();assert.equal(await page.locator('[name=value]').inputValue(),'');await page.locator('#cancel').click();
 console.log('PASS local suggestions, explicit measurements, category reset, editable titles and current date shortcut');
 await page.locator('.quick-button').first().click();await page.locator('[name=type]').selectOption('appointment');
 await page.locator('.preset-section button').filter({hasText:'Retorno veterinário'}).click();assert.equal(await page.locator('[name=title]').inputValue(),'Retorno veterinário');assert.equal(await page.locator('.quick-notes').isVisible(),false);
 await page.locator('[name=type]').selectOption('medication');await page.locator('.preset-section button').filter({hasText:'Instruções da receita'}).click();assert.equal(await page.locator('[name=care_prescribedDose]').inputValue(),'');assert.equal(await page.locator('[name=care_route]').inputValue(),'');assert.equal(await page.locator('[name=notes]').inputValue(),'');await page.locator('#cancel').click();
 await page.locator('#nav button').nth(4).click();await page.getByRole('button',{name:'Editar',exact:true}).first().click();await page.locator('details').filter({has:page.locator('[name=profile_sex]')}).locator('summary').click();
 await page.locator('[name=profile_sex]').locator('..').locator('..').getByRole('button',{name:'Fêmea',exact:true}).click();await page.locator('[name=profile_environment]').locator('..').locator('..').getByRole('button',{name:'Dentro de casa',exact:true}).click();
 assert.equal(await page.locator('[name=profile_sex]').inputValue(),'Fêmea');assert.equal(await page.locator('[name=profile_environment]').inputValue(),'Dentro de casa');await page.locator('#save').click();await page.locator('dialog').waitFor({state:'hidden'});await page.locator('#nav button').nth(0).click();
 console.log('PASS contextual presets, additive notes, no automatic keyboard, pet choices and blank medical instructions');

 // Guided water entry: only measured consumption has a numeric value.
 await page.getByRole('button',{name:'Hidratação',exact:true}).click();
 assert.equal(await page.locator('#save').isVisible(),false);
 await page.locator('.quiz-choice').first().click();assert.equal(await page.locator('[name=quizAmount]').inputValue(),'');
 await page.locator('.quiz-amounts button').first().click();assert.equal(await page.locator('[name=quizAmount]').inputValue(),'25');
 await page.locator('[name=quizAmount]').fill('37.5');await page.locator('#save').click();
 await page.locator('.quiz-receipt').getByText('37,5 ml',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Voltar uma pergunta',exact:true}).click();assert.equal(await page.locator('[name=quizAmount]').inputValue(),'37.5');
 await page.locator('#save').click();await page.locator('#save').click();await page.locator('dialog').waitFor({state:'hidden'});
 for(const choice of [1,2]){await page.getByRole('button',{name:'Hidratação',exact:true}).click();await page.locator('.quiz-choice').nth(choice).click();await page.locator('.quiz-receipt').getByText('Quantidade não medida',{exact:true}).waitFor();await page.locator('#save').click();await page.locator('dialog').waitFor({state:'hidden'});}
 const waterRecords=await page.evaluate(async()=>{const {load}=await import('/packages/database/repository.js');return (await load()).records.filter(r=>r.type==='water');});
 assert.equal(waterRecords.length,3);assert.equal(waterRecords.filter(r=>r.value===null).length,2);assert.equal(waterRecords.find(r=>r.value!==null).value,37.5);
 console.log('PASS guided measured/unknown/fresh water, explicit review, custom amount, back navigation and null persistence');
 await page.locator('.local-insights').screenshot({path:'test-results/local-insights-mobile.png'});
 await page.locator('.local-insights [data-insight=history] button').click();await page.locator('.report-document').waitFor();await page.locator('#nav button').nth(0).click();
 console.log('PASS explained local hints and working report action without automatic writes');
 await page.getByRole('button',{name:'Nova tarefa'}).click();await page.locator('[name=title]').fill('Cuidados prescritos');await page.locator('[name=kind]').selectOption('medication');await page.locator('[name=notes]').fill('Conforme prescrição');await page.getByRole('button',{name:'Salvar',exact:true}).click();await page.locator('dialog').waitFor({state:'hidden'});
 await page.getByRole('button',{name:'Concluir',exact:true}).click();await page.locator('#save').click();await page.locator('dialog').waitFor({state:'hidden'});await page.getByText('✓ Concluído',{exact:true}).waitFor();await page.reload();await page.getByText('✓ Concluído',{exact:true}).waitFor();console.log('PASS create, weight, administration and restart');
 await page.screenshot({path:'test-results/mobile-dashboard.png',fullPage:true});
 await page.locator('#nav button').nth(1).click();await page.locator('[name=search]').fill('inexistente');await page.getByText('Nenhum registro encontrado.',{exact:true}).waitFor();await page.locator('[name=search]').fill('Pesagem');await page.getByRole('heading',{name:'Pesagem',exact:true}).waitFor();
 await page.getByRole('button',{name:'Editar',exact:true}).last().click();await page.locator('[name=title]').fill('<img src=x onerror=alert(1)>');await page.getByRole('button',{name:'Salvar',exact:true}).click();await page.locator('dialog').waitFor({state:'hidden'});await page.getByRole('heading',{name:'<img src=x onerror=alert(1)>',exact:true}).waitFor();assert.equal(await page.locator('#main img[src=x]').count(),0);console.log('PASS history search, edit and escaped user content');
 for(const width of [320,360,390,768,1280]){
  await page.setViewportSize({width,height:width===768?390:844});
  for(let nav=0;nav<5;nav++){await page.locator('#nav button').nth(nav).click();assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`Overflow ${width} screen ${nav}`);}
  await page.locator('#nav button').nth(0).click();await page.locator('.quick-button').nth(1).click();for(let stage=0;stage<3;stage++){assert(await page.locator('dialog').evaluate(n=>n.scrollWidth<=n.clientWidth),`Water quiz ${width} step ${stage}`);if(stage===0)await page.locator('.quiz-choice').first().click();else if(stage===1){await page.locator('.quiz-amounts button').first().click();await page.locator('#save').click();}}await page.locator('#cancel').click();
 }
 for(const lang of ['pt-BR','fr','en','es','it','de']){
  await page.setViewportSize({width:360,height:780});await page.locator('#lang').selectOption(lang);await page.waitForFunction(l=>document.documentElement.lang===l,lang);
  for(let nav=0;nav<5;nav++){await page.locator('#nav button').nth(nav).click();assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`Locale overflow ${lang} screen ${nav}`);}
  await page.locator('#nav button').nth(0).click();assert(await page.locator('.local-insights article').count()>0);await page.locator('.local-insights summary').first().click();assert(await page.locator('.local-insights details[open]').count()>0);await page.locator('.quick-button').first().click();
  if(lang==='pt-BR')await page.screenshot({path:'test-results/easy-input-mobile.png'});
  assert(await page.locator('.suggestion-chip').count()>0);await page.locator('.suggestion-chip').first().click();
  assert(await page.locator('[name=title]').inputValue());
  assert(await page.locator('dialog').evaluate(n=>n.scrollWidth<=n.clientWidth),`Suggestion dialog overflow ${lang}`);
  for(const chip of await page.locator('.suggestion-chip:visible').all())assert((await chip.boundingBox()).height>=44);
  await page.locator('#cancel').click();
  await page.locator('.quick-button').nth(1).click();
  if(lang==='pt-BR')await page.screenshot({path:'test-results/water-quiz-mobile.png'});
  assert(await page.locator('dialog').evaluate(n=>n.scrollWidth<=n.clientWidth),`Water choices overflow ${lang}`);
  await page.locator('.quiz-choice').first().click();await page.locator('.quiz-amounts button').last().click();
  assert(await page.locator('dialog').evaluate(n=>n.scrollWidth<=n.clientWidth),`Water amount overflow ${lang}`);
  await page.locator('#save').click();assert(await page.locator('dialog').evaluate(n=>n.scrollWidth<=n.clientWidth),`Water review overflow ${lang}`);await page.locator('#cancel').click();

 }
 await page.locator('#lang').selectOption('pt-BR');await page.locator('#nav button').nth(4).click();await page.getByRole('heading',{name:'Meus gatos',exact:true}).waitFor();
 await page.locator('input[type=checkbox]').check();await page.waitForFunction(()=>document.body.classList.contains('dark'));await page.screenshot({path:'test-results/mobile-dark.png',fullPage:true});await page.locator('#nav button').nth(0).click();await page.locator('.quick-button').nth(1).click();await page.screenshot({path:'test-results/water-quiz-dark.png'});assert(await page.locator('dialog').evaluate(n=>n.scrollWidth<=n.clientWidth));await page.locator('#cancel').click();await page.locator('#nav button').nth(4).click();await page.locator('input[type=checkbox]').uncheck();
 await page.getByRole('button',{name:'Cadastrar gato'}).click();await page.locator('[name=name]').fill('Formulário mobile');await page.locator('[name=notes]').focus();assert(await page.evaluate(()=>document.activeElement.name==='notes'));await page.getByRole('button',{name:'Cancelar',exact:true}).click();console.log('PASS five viewports, six locales, dark mode and mobile dialog');
 const other=await context.newPage();await other.goto(url);await other.getByRole('heading',{name:'Miko',exact:true}).waitFor();
 await page.getByRole('button',{name:'Cadastrar gato'}).click();await page.locator('[name=name]').fill('Rascunho preservado');
 await other.getByRole('button',{name:'Nova tarefa'}).click();await other.locator('[name=title]').fill('Escovar');await other.getByRole('button',{name:'Salvar',exact:true}).click();await other.locator('dialog').waitFor({state:'hidden'});
 await page.getByRole('button',{name:'Salvar',exact:true}).click();await page.locator('#editorStatus').filter({hasText:'Outra aba alterou os dados'}).waitFor();assert.equal(await page.locator('[name=name]').inputValue(),'Rascunho preservado');await page.getByRole('button',{name:'Cancelar',exact:true}).click();await other.close();await page.reload();await page.getByRole('heading',{name:'Miko',exact:true}).waitFor();console.log('PASS stale tab conflict visible inside dialog with retained draft');
 await page.locator('#nav button').nth(4).click();const downloadPromise=page.waitForEvent('download');await page.getByRole('button',{name:'Exportar backup JSON'}).click();const download=await downloadPromise;await download.saveAs('test-results/backup.json');
 await page.locator('input[type=file]').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{"version":0}')});await page.locator('#toast').filter({hasText:'Não foi possível concluir'}).waitFor();
 await page.locator('input[type=file]').setInputFiles('test-results/backup.json');await page.locator('#toast').filter({hasText:'Salvo'}).waitFor();console.log('PASS backup export, invalid rejection and valid restore');
 await page.evaluate(()=>navigator.serviceWorker.ready);if(!await page.evaluate(()=>Boolean(navigator.serviceWorker.controller)))await page.reload();await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);await context.setOffline(true);await page.reload();await page.getByRole('heading',{name:'Miko',exact:true}).waitFor();await page.getByText('4,2 kg',{exact:true}).waitFor();assert(await page.locator('.mascot').evaluate(i=>i.complete&&i.naturalWidth>0));await page.locator('.quick-button').nth(1).click();assert(await page.locator('.quiz-choice img').evaluateAll(imgs=>imgs.every(i=>i.complete&&i.naturalWidth>0)));await page.locator('#cancel').click();assert(await page.locator('.local-insights article').count()>0);console.log('PASS offline reload, persisted records, cached mascot, local insights and water quiz illustrations');assert.deepEqual(errors,[]);await context.setOffline(false);await context.close();
}finally{if(browser)await browser.close();server.kill();}
