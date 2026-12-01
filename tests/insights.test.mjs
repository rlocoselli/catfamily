import test from 'node:test';
import assert from 'node:assert/strict';
import {empty,complete} from '../packages/domain/core.js';
import {localInsights} from '../packages/analytics/insights.js';
const now='2026-12-01T12:00';
function fixture(){const s=empty();s.pets=[{id:'p',archived:false},{id:'other',archived:false}];return s;}
function record(s,type,date,value=null,petId='p'){s.records.push({id:String(s.records.length),petId,type,date,value,title:'Private <text>',notes:'Do not expose'});}
function task(s,extra={}){const t={id:'task',petId:'p',title:'Private task',kind:'medication',repeat:'daily',start:'2026-11-01',end:'',time:'08:00',times:['08:00','12:00','20:00'],notes:'Verbatim prescription',archived:false,...extra};s.tasks.push(t);return t;}
test('local insight engine is deterministic, read-only, scoped and excludes future history',()=>{
 const s=fixture();record(s,'water','2026-12-01T12:01',100);record(s,'water','2026-12-01T10:00',30,'other');const before=structuredClone(s);
 assert.deepEqual(localInsights(s,'p',now).map(h=>h.code),['start']);assert.deepEqual(localInsights(s,'p',now),localInsights(s,'p',now));assert.deepEqual(s,before);
 s.pets[0].archived=true;assert.deepEqual(localInsights(s,'p',now),[]);assert.deepEqual(localInsights(s,'missing',now),[]);assert.throws(()=>localInsights(s,'p','2026-02-30T12:00'));
});
test('unknown water triggers an organizational hint; measured zero is never unknown',()=>{
 const s=fixture();record(s,'water','2026-11-25T10:00');record(s,'water','2026-12-01T09:00');record(s,'water','2026-11-24T10:00',100);
 assert.equal(localInsights(s,'p',now)[0].code,'water');assert.equal(localInsights(s,'p',now)[0].facts.count,2);
 record(s,'water','2026-12-01T10:00',0);assert.equal(localInsights(s,'p',now)[0].code,'history');
});
test('pending occurrences honor time, explicit partial/missed statuses, archived tasks and recurrence',()=>{
 const s=fixture(),t=task(s);assert.equal(localInsights(s,'p',now)[0].facts.count,2);
 complete(s,t,'2026-12-01','2026-12-01T08:00:00Z',{time:'08:00',status:'missed'});complete(s,t,'2026-12-01','2026-12-01T12:00:00Z',{time:'12:00',status:'partial'});
 assert(!localInsights(s,'p',now).some(h=>h.code==='pending'));t.archived=true;assert(!localInsights(s,'p','2026-12-01T21:00').some(h=>h.code==='pending'));
 const other=fixture();task(other,{repeat:'once',start:'2026-11-30'});assert(!localInsights(other,'p',now).some(h=>h.code==='pending'));
});
test('appointment tip uses earliest future appointment within seven calendar days only',()=>{
 const s=fixture();record(s,'appointment','2026-12-09T10:00');record(s,'appointment','2026-12-01T11:59');record(s,'appointment','2026-12-05T10:00');record(s,'appointment','2026-12-02T10:00');
 const h=localInsights(s,'p',now)[0];assert.equal(h.code,'appointment');assert.equal(h.facts.date,'2026-12-02T10:00');assert(!JSON.stringify(h).includes('Private'));
});
test('weight hint needs distinct observed days and does not infer a healthy range',()=>{
 const s=fixture();record(s,'weight','2026-12-01T08:00',4);record(s,'weight','2026-12-01T09:00',4.2);assert(!localInsights(s,'p',now).some(h=>h.code==='weight'));
 record(s,'weight','2026-11-02T10:00',3.9);const h=localInsights(s,'p',now).find(h=>h.code==='weight');assert.equal(h.facts.count,2);assert.deepEqual(Object.keys(h.facts).sort(),['count','end','start']);
});
test('priority is stable and bounded, with no records or prescribed instructions in output',()=>{
 const s=fixture();record(s,'appointment','2026-12-02T10:00');task(s);record(s,'water','2026-12-01T10:00');record(s,'weight','2026-11-30T09:00',4);record(s,'weight','2026-12-01T09:00',4.1);
 const result=localInsights(s,'p',now);assert.deepEqual(result.map(h=>h.code),['appointment','pending','water']);assert.equal(result.length,3);assert(!JSON.stringify(result).includes('prescription'));assert(!JSON.stringify(result).includes('Private'));
});
