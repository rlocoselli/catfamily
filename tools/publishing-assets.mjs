import {createHash} from 'node:crypto';
import {chromium} from 'playwright';
import {spawn,execFileSync} from 'node:child_process';
import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {tr} from '../packages/i18n/messages.js';
const root=resolve('publishing/google-play'),listings=JSON.parse(await readFile(root+'/listings.json','utf8'));
const versionCode=Number((await readFile('android/app/build.gradle','utf8')).match(/versionCode (\d+)/)[1]);
const port=8776,origin=`http://127.0.0.1:${port}`,url=origin+'/apps/web/';
const server=spawn('python3',['-m','http.server',String(port),'--bind','127.0.0.1'],{stdio:'ignore'});
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const names={
 'pt-BR':['Trocar a água','Escovar com carinho','Cuidados prescritos','Conforme orientação veterinária registrada','Ração seca','Água medida','Limpeza da caixa','Pesagem','Alimentação','Consulta registrada','Foto de um dia tranquilo','Registro fictício para demonstração'],
 'en':['Refresh the water','Gentle brushing','Prescribed care','As recorded from veterinary instructions','Dry food','Measured water','Litter cleaning','Weigh-in','Food','Recorded appointment','A peaceful day photo','Fictional demonstration entry'],
 'fr':['Changer l’eau','Brossage tout doux','Soins prescrits','Selon les instructions vétérinaires notées','Croquettes','Eau mesurée','Nettoyage de litière','Pesée','Alimentation','Consultation enregistrée','Photo d’une journée paisible','Entrée fictive de démonstration'],
 'es':['Cambiar el agua','Cepillado con cariño','Cuidados prescritos','Según indicaciones veterinarias registradas','Comida seca','Agua medida','Limpieza del arenero','Pesaje','Alimentación','Consulta registrada','Foto de un día tranquilo','Registro ficticio de demostración'],
 'it':['Cambiare l’acqua','Spazzolatura delicata','Cure prescritte','Secondo le indicazioni veterinarie annotate','Cibo secco','Acqua misurata','Pulizia lettiera','Pesata','Alimentazione','Visita registrata','Foto di una giornata tranquilla','Dato fittizio dimostrativo'],
 'de':['Wasser erneuern','Sanftes Bürsten','Verordnete Pflege','Laut notierter tierärztlicher Anweisung','Trockenfutter','Gemessenes Wasser','Katzenklo reinigen','Wiegen','Futter','Erfasster Termin','Foto eines ruhigen Tages','Fiktiver Beispieleintrag']
};
const shots=['01-home','02-care','03-statistics','04-calendar','05-photos','06-reports','07-finances'];
const altRows=[
 ['Início com perfil do gato e registros rápidos','Accueil avec profil et saisie rapide','Home with cat profile and quick entries','Inicio con perfil y registros rápidos','Home con profilo e inserimento rapido','Startseite mit Katzenprofil und Schnelleinträgen'],
 ['Cuidados do dia com horários separados','Soins du jour avec horaires distincts','Today’s care with separate scheduled times','Cuidados del día con horarios separados','Cure del giorno con orari distinti','Tagespflege mit getrennten Uhrzeiten'],
 ['Estatísticas dos registros e evolução do peso','Statistiques des entrées et suivi du poids','Record statistics and weight history','Estadísticas de registros y evolución del peso','Statistiche dei dati e andamento del peso','Statistik der Einträge und Gewichtsverlauf'],
 ['Agenda diária de cuidados','Agenda quotidien des soins','Daily care calendar','Agenda diaria de cuidados','Agenda giornaliera delle cure','Tageskalender der Pflege'],
 ['Álbum com uma foto demonstrativa','Album avec une photo de démonstration','Library with a demonstration photo','Álbum con una foto de demostración','Album con una foto dimostrativa','Album mit einem Beispielfoto'],
 ['Relatório com período e exportação em PDF','Rapport avec période et export PDF','Report period and PDF export controls','Informe con período y exportación PDF','Report con periodo ed esportazione PDF','Bericht mit Zeitraum und PDF-Export'],
 ['Finanças com moeda selecionada e orçamento','Finances avec devise et budget','Finances with selected currency and budget','Finanzas con moneda y presupuesto','Finanze con valuta e budget','Finanzen mit Währung und Budget']
];
let browser;
try{
 for(let i=0;i<60;i++){try{if((await fetch(url)).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({args:['--no-sandbox']});
 const artwork=await browser.newPage({viewport:{width:1024,height:500},deviceScaleFactor:1});
 const svg=(await readFile('assets/branding/miko.svg','utf8')).replace('rx="30"','rx="0"');await writeFile(root+'/source/play-icon.svg',svg);
 await artwork.goto(url);const icon=await artwork.evaluate(async svg=>{const image=new Image();await new Promise((ok,fail)=>{image.onload=ok;image.onerror=fail;image.src='data:image/svg+xml;base64,'+btoa(svg);});const canvas=document.createElement('canvas');canvas.width=512;canvas.height=512;canvas.getContext('2d',{alpha:true}).drawImage(image,0,0,512,512);return canvas.toDataURL('image/png').split(',')[1];},svg);await writeFile(root+'/artwork/icon-512.png',Buffer.from(icon,'base64'));
 const template=await readFile(root+'/source/feature-template.html','utf8'),provenance=[];
 let localeIndex=0;
 for(const [locale,listing] of Object.entries(listings)){
  if(process.env.CATFAMILY_STORE_LOCALES&&!process.env.CATFAMILY_STORE_LOCALES.split(',').includes(locale)){localeIndex++;continue;}
  const lang=listing.appLanguage,metadata=root+'/fastlane/metadata/android/'+locale,images=metadata+'/images',screens=images+'/phoneScreenshots';await mkdir(screens,{recursive:true});await mkdir(metadata+'/changelogs',{recursive:true});
  for(const[file,key]of [['title.txt','title'],['short_description.txt','short'],['full_description.txt','full']])await writeFile(metadata+'/'+file,listing[key]+'\n');await writeFile(metadata+`/changelogs/${versionCode}.txt`,listing.changes+'\n');await copyFile(root+'/artwork/icon-512.png',images+'/icon.png');
  await artwork.goto(origin+'/publishing/google-play/source/feature-template.html');await artwork.setContent(template.replace('__HEADLINE__',escape(listing.headline).replaceAll('\n','<br>')).replace('__TAGLINE__',escape(listing.tagline)));
  await artwork.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()));});if(!await artwork.locator('h1').evaluate(n=>n.scrollWidth<=n.clientWidth))throw Error('Feature text overflow '+locale);await artwork.screenshot({path:images+'/featureGraphic.jpg',type:'jpeg',quality:96});
  const context=await browser.newContext({viewport:{width:360,height:640},deviceScaleFactor:3,locale,serviceWorkers:'block',reducedMotion:'reduce'}),page=await context.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(url);await page.locator('#splash').waitFor({state:'detached'});
  await page.evaluate(async({lang,words})=>{
   const {empty,localDay,complete}=await import('/packages/domain/core.js'),repo=await import('/packages/database/repository.js'),{shiftDay}=await import('/packages/analytics/summary.js'),{prepareMedia}=await import('/packages/media/files.js');
   const file=await fetch('/publishing/google-play/source/demo-cat.png').then(r=>r.blob()),photo=await prepareMedia(new File([file],'Luna-demo.png',{type:'image/png'}),{photo:true});
   const s=empty(),day=localDay();s.settings.lang=lang;s.pets=[{id:'demo-luna',name:'Luna',breed:'',birth:'2022-05-20',notes:words[11],archived:false,photo},{id:'demo-milo',name:'Milo',breed:'',birth:'2023-08-15',notes:words[11],archived:false}];
   const add=(id,type,title,date,value,extra={})=>s.records.push({id,petId:'demo-luna',type,title,date,value,notes:words[11],...extra});
   for(let i=0;i<14;i++){const d=shiftDay(day,-i);add('food-'+i,'food',words[4],d+'T08:00',45+(i%3)*3);add('water-'+i,'water',words[5],d+'T09:00',120+(i%4)*10);if(i%3===0)add('weight-'+i,'weight',words[7],d+'T10:00',4.1-i*.008);}
   add('expense-food','expense',words[8],shiftDay(day,-2)+'T12:00',2490,{currency:'EUR',category:'food'});add('expense-vet','expense',words[9],shiftDay(day,-7)+'T12:00',4500,{currency:'EUR',category:'veterinary'});add('photo','health',words[10],day+'T11:00',null,{attachments:[photo]});
   s.tasks=[{id:'water-task',petId:'demo-luna',title:words[0],kind:'care',repeat:'daily',start:shiftDay(day,-15),end:'',time:'09:00',notes:'',archived:false},{id:'brush-task',petId:'demo-luna',title:words[1],kind:'care',repeat:'daily',start:shiftDay(day,-15),end:'',time:'18:00',notes:'',archived:false},{id:'prescribed-task',petId:'demo-luna',title:words[2],kind:'medication',repeat:'daily',start:shiftDay(day,-15),end:'',time:'08:00',times:['08:00','20:00'],notes:words[3],archived:false}];
   complete(s,s.tasks[0],day);for(let i=1;i<8;i++)complete(s,s.tasks[1],shiftDay(day,-i));s.settings.budgets={'demo-luna:EUR':15000};await repo.load();await repo.save(s);
  },{lang,words:names[lang]});await page.reload();await page.locator('#splash').waitFor({state:'detached'});await page.getByRole('heading',{name:'Luna',exact:true}).waitFor();
  const capture=async index=>{console.log('Rendering',locale,shots[index]);await page.evaluate(()=>document.fonts.ready);await page.locator('#toast').evaluate(n=>{if(n.textContent)throw Error('Unexpected toast during capture');});if(!await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))throw Error('Screenshot overflow '+locale);await page.screenshot({path:screens+'/'+shots[index]+'.jpg',type:'jpeg',quality:96,animations:'disabled'});};
  await capture(0);
  await page.locator('#nav button').nth(1).click();await page.locator('.care-illustration').evaluate(n=>window.scrollTo(0,n.offsetTop+n.offsetHeight-78));await capture(1);
  await page.locator('#nav button').nth(3).click();await page.locator('.stats-chart-tabs').evaluate(n=>window.scrollTo(0,n.getBoundingClientRect().top+scrollY-85));await capture(2);
  await page.locator('#nav button').nth(1).click();await page.getByRole('button',{name:tr(lang,'agenda'),exact:true}).first().click();await page.getByRole('button',{name:tr(lang,'view_day'),exact:true}).click();await page.locator('.agenda-day').first().evaluate(n=>window.scrollTo(0,n.getBoundingClientRect().top+scrollY-85));await capture(3);
  await page.locator('#nav button').nth(1).click();await page.getByRole('button',{name:tr(lang,'library'),exact:true}).click();await page.evaluate(()=>scrollTo(0,0));await page.locator('.library-item img').evaluate(i=>i.decode());await capture(4);
  await page.locator('#nav button').nth(0).click();await page.getByRole('button',{name:tr(lang,'reportOpen'),exact:true}).click();await page.locator('.report-export-actions').evaluate(n=>window.scrollTo(0,n.getBoundingClientRect().top+scrollY-190));await capture(5);
  await page.locator('#nav button').nth(4).click();await page.getByRole('button',{name:tr(lang,'finances'),exact:true}).click();await page.locator('#main > .card').nth(1).evaluate(n=>window.scrollTo(0,n.getBoundingClientRect().top+scrollY-85));await capture(6);
  if(errors.length)throw Error(errors.join('; '));const alt=Object.fromEntries(shots.map((s,i)=>[s+'.jpg',altRows[i][({'pt-BR':0,'fr-FR':1,'en-US':2,'es-ES':3,'it-IT':4,'de-DE':5})[locale]]]));await writeFile(metadata+'/image-alt-text.json',JSON.stringify({icon:'CatFamily',featureGraphic:listing.tagline,screenshots:alt},null,2)+'\n');
  provenance.push({locale,appLanguage:lang,screenshots:shots.map(s=>s+'.jpg'),capture:'Actual application UI rendered in Chromium, 360×640 CSS px, DPR 3; not a physical-device screenshot',fictionalData:true,syntheticPetPhoto:true,noUiMockups:true});await context.close();localeIndex++;console.log('Captured '+locale+': feature graphic and seven actual-UI phone screenshots');
 }
 await artwork.close();
 const gallery=await browser.newPage({viewport:{width:1800,height:650},deviceScaleFactor:1});await gallery.goto(origin+'/publishing/google-play/source/feature-template.html');
 for(const locale of Object.keys(listings)){
  await gallery.setContent(`<html><style>body{margin:0;padding:20px;background:#faf7f2;font:14px system-ui;color:#24594b}h1{font-size:22px}section{display:flex;gap:14px}figure{margin:0;width:238px}img{width:238px;height:423px;object-fit:contain;border-radius:12px;border:1px solid #d9e2d4}figcaption{font-size:11px;padding-top:8px}</style><h1>CatFamily · ${locale} · actual UI / fictional demonstration data</h1><section>${shots.map(s=>`<figure><img src="${origin}/publishing/google-play/fastlane/metadata/android/${locale}/images/phoneScreenshots/${s}.jpg"><figcaption>${s}</figcaption></figure>`).join('')}</section></html>`);await gallery.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));await gallery.screenshot({path:root+'/artwork/contact-sheet-'+locale+'.jpg',type:'jpeg',quality:92});
 }
 await gallery.close();await writeFile(root+'/CAPTURE-PROVENANCE.json',JSON.stringify({appId:'com.audela.catfamily',appVersion:JSON.parse(await readFile('package.json','utf8')).version,sourceFiles:Object.fromEntries(await Promise.all(['apps/web/src/app.js','apps/web/src/style.css','packages/i18n/messages.js'].map(async file=>[file,createHash('sha256').update(await readFile(file)).digest('hex')]))),workingTreeCapture:true,baseCommit:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),capturedAt:new Date().toISOString(),physicalDeviceValidated:false,locales:Object.entries(listings).map(([locale,l])=>({locale,appLanguage:l.appLanguage,screenshots:shots.map(s=>s+'.jpg'),capture:'Actual application UI in Chromium at 360x640 CSS px / DPR 3; not physical Android captures',fictionalData:true,syntheticPetPhoto:true,noUiMockups:true}))},null,2)+'\n');
 console.log('Publishing artwork and metadata generated without touching user workspaces.');
}finally{if(browser)await browser.close();server.kill();}
