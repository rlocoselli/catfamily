import test from 'node:test';
import assert from 'node:assert/strict';
import {empty,validate,isDue,complete} from '../packages/domain/core.js';
import {validMedia,MAX_MEDIA_CHARS} from '../packages/domain/media.js';
import {buildReport} from '../packages/reports/data.js';
import {reportHTML,reportCSV,reportText} from '../packages/reports/export.js';
const image={name:'photo.png',type:'image/png',data:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aWQAAAABJRU5ErkJggg=='};
function fixture(){const s=empty();s.pets=[{id:'p',name:'Miko',breed:'',birth:'',notes:'',archived:false}];s.records=[{id:'r',petId:'p',type:'health',title:'Visit',date:'2026-11-29T12:00',value:null,notes:''}];return s;}
test('optional media preserves legacy schema and round trips photos and PDFs',()=>{
 const s=fixture();assert.equal(validate(s),s);s.pets[0].photo=image;s.records[0].attachments=[{name:'exam.pdf',type:'application/pdf',data:'data:application/pdf;base64,JVBERi0xLjcK'}];assert.deepEqual(validate(JSON.parse(JSON.stringify(s))),s);
});
test('invalid media, type spoofing and oversized snapshot cannot be imported',()=>{
 for(const m of [{...image,type:'image/svg+xml'},{...image,data:'https://example.com/photo.png'},{...image,data:'data:image/png;base64,PHN2Zz4='},{...image,data:image.data+'!'},{...image,name:'x'.repeat(161)}]){assert.equal(validMedia(m),false);const s=fixture();s.pets[0].photo=m;assert.throws(()=>validate(s));}
 const s=fixture();s.records[0].attachments=Array(4).fill(image);assert.throws(()=>validate(s));s.records[0].attachments=[];
 const large={...image,data:'data:image/png;base64,'+btoa('\x89PNG\r\n\x1a\n'+'x'.repeat(200000))};assert(validMedia(large));s.pets=Array.from({length:40},(_,i)=>({...s.pets[0],id:'p'+i,photo:large}));s.records=[];assert(s.pets.reduce((n,p)=>n+p.photo.data.length,0)>MAX_MEDIA_CHARS);assert.throws(()=>validate(s),/media_limit/);
});
test('report media is opt-in, pet-filtered and excluded from CSV and share summary',()=>{
 const s=fixture();s.pets[0].photo=image;s.records[0].attachments=[{...image,name:'<script>private.png'}];const o={petId:'p',start:'2026-11-01',end:'2026-11-29'};
 const normal=buildReport(s,o,'2026-11-29');assert(!JSON.stringify(normal).includes('base64'));const r=buildReport(s,{...o,includeMedia:true},'2026-11-29');assert.equal(r.pet.photo.data,image.data);assert(reportHTML(r,'pt-BR').includes(image.data));assert(reportHTML(r,'pt-BR').includes('&lt;script&gt;private.png'));assert(!reportHTML(r,'pt-BR').includes('<script>'));assert(!reportCSV(r,'pt-BR').includes('base64'));assert(!reportText(r,'pt-BR').includes('base64'));assert(!reportText(r,'pt-BR').includes('private.png'));
});
test('weekly/monthly/yearly recurrence handles DST, month-end, leap year and boundaries',()=>{
 const t={id:'t',petId:'p',title:'Care',notes:'',kind:'care',repeat:'weekly',start:'2026-03-22',end:'',time:'08:00',archived:false};
 assert(isDue(t,'2026-03-29'));assert(!isDue(t,'2026-03-30'));assert(!isDue(t,'2026-03-15'));
 const m={...t,repeat:'monthly',start:'2024-01-31'};for(const d of ['2024-02-29','2024-03-31','2024-04-30'])assert(isDue(m,d));assert(!isDue(m,'2024-03-30'));
 const y={...m,repeat:'yearly',start:'2024-02-29'};assert(isDue(y,'2025-02-28'));assert(isDue(y,'2028-02-29'));assert(!isDue(y,'2025-03-29'));assert(!isDue({...y,archived:true},'2025-02-28'));assert(!isDue({...y,end:'2025-01-01'},'2025-02-28'));
 const s=fixture();s.tasks=[m];assert(complete(s,m,'2024-02-29'));assert.equal(complete(s,m,'2024-02-29'),false);assert.equal(validate(s).completions.length,1);
});
test('structured veterinary fields validate without changing prescribed text and are private by default',()=>{
 const s=fixture();s.records[0].type='medication';s.records[0].care={product:'Prescribed product',prescribedDose:'  PRIVATE_DOSE exactly as prescribed  ',route:'Oral',veterinarian:'Clinic',batch:'',nextDate:'2026-12-15'};validate(s);
 const options={petId:'p',start:'2026-11-01',end:'2026-11-29'};assert(!JSON.stringify(buildReport(s,options,'2026-11-29')).includes('PRIVATE_DOSE'));
 const r=buildReport(s,{...options,includeNotes:true},'2026-11-29');assert.equal(r.records[0].care.prescribedDose,s.records[0].care.prescribedDose);assert(reportHTML(r,'pt-BR').includes('PRIVATE_DOSE'));assert(!reportText(r,'pt-BR').includes('PRIVATE_DOSE'));
 s.records[0].care.nextDate='2026-02-30';assert.throws(()=>validate(s));s.records[0].care.nextDate='';s.records[0].care.suggestedDose='no';assert.throws(()=>validate(s));
});
