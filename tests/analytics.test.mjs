import test from 'node:test';
import assert from 'node:assert/strict';
import {empty} from '../packages/domain/core.js';
import {periodSummary,bucketSeries,shiftDay,dayNumber} from '../packages/analytics/summary.js';
const state=()=>empty();
const record=(s,type,value,day,petId='p',time='12:00')=>s.records.push({id:String(s.records.length),petId,type,value,date:`${day}T${time}`,title:'Entry',notes:''});
test('calendar periods are inclusive and stable across leap days and DST',()=>{
 assert.equal(shiftDay('2024-03-01',-1),'2024-02-29');assert.equal(shiftDay('2026-03-29',1),'2026-03-30');assert.equal(dayNumber('2026-10-26')-dayNumber('2026-10-25'),1);
 assert.equal(periodSummary(state(),'p',7,'2024-03-02').start,'2024-02-25');assert.throws(()=>periodSummary(state(),'p',8,'2026-01-01'));assert.throws(()=>dayNumber('2026-02-29'));
});
test('missing measurements, explicit zero and unknown quantity are distinct; filter pet and future dates',()=>{
 const s=state();record(s,'food',0,'2026-11-29');record(s,'food',null,'2026-11-28');record(s,'water',30,'2026-11-29','other');record(s,'water',50,'2026-11-30');
 const data=periodSummary(s,'p',7,'2026-11-29');assert.equal(data.count,2);assert.equal(data.metrics.food.value,0);assert.equal(data.metrics.food.count,1);assert.equal(data.metrics.food.days,1);assert.equal(data.metrics.water.value,null);assert.equal(data.metrics.expense.value,null);assert.equal(data.activeDays,2);
});
test('totals compare equal preceding periods without inventing a baseline or dividing by zero',()=>{
 const s=state();record(s,'food',10,'2026-11-16');record(s,'food',999,'2026-11-15');record(s,'food',20,'2026-11-23');record(s,'water',0,'2026-11-22');record(s,'water',50,'2026-11-29');record(s,'expense',125,'2026-11-29');
 const data=periodSummary(s,'p',7,'2026-11-29');assert.equal(data.metrics.food.value,20);assert.equal(data.metrics.food.baseline,10);assert.equal(data.metrics.food.percent,100);assert.equal(data.metrics.water.change,50);assert.equal(data.metrics.water.percent,null);assert.equal(data.metrics.expense.value,125);assert.equal(data.metrics.expense.change,null);
});
test('weight uses the last reading per day, keeps gaps, and compares only distinct observed days',()=>{
 const s=state();record(s,'weight',4,'2026-11-01','p','08:00');record(s,'weight',4.1,'2026-11-01','p','16:00');record(s,'weight',4.3,'2026-11-29');
 const m=periodSummary(s,'p',30,'2026-11-30').metrics.weight;assert.equal(m.count,3);assert.equal(m.days,2);assert.equal(m.value,4.3);assert.equal(m.baseline,4.1);assert(Math.abs(m.change-.2)<1e-10);assert.equal(m.daily[1].value,null);
 const one=periodSummary(s,'p',7,'2026-11-30').metrics.weight;assert.equal(one.change,null);
});
test('completed care preserves archived history without inferring missed administrations',()=>{
 const s=state();s.completions=[{petId:'p',day:'2026-11-29'},{petId:'p',day:'2026-11-28'},{petId:'other',day:'2026-11-29'},{petId:'p',day:'2026-11-30'}];const data=periodSummary(s,'p',7,'2026-11-29');assert.equal(data.completed,2);assert.equal(data.activeDays,2);assert.equal(data.count,0);
});
test('chart buckets preserve unknown vs zero and the exact observed total',()=>{
 const daily=Array.from({length:365},(_,i)=>({day:shiftDay('2026-01-01',i),value:i===364?10:i===0?0:null}));const buckets=bucketSeries(daily);assert(buckets.length<=12);assert.equal(buckets[0].value,0);assert.equal(buckets[1].value,null);assert.equal(buckets.at(-1).value,10);assert.equal(buckets.reduce((n,b)=>n+b.observed,0),2);
});
