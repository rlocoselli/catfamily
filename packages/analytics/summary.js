import {localDay,validDay,TYPES} from '../domain/core.js';
const DAY=86400000;
export function dayNumber(day){if(!validDay(day))throw Error('invalid_day');const [y,m,d]=day.split('-').map(Number);const date=new Date(0);date.setUTCFullYear(y,m-1,d);date.setUTCHours(0,0,0,0);return date.getTime()/DAY;}
export const shiftDay=(day,offset)=>new Date((dayNumber(day)+offset)*DAY).toISOString().slice(0,10);
export function periodSummary(state,petId,days=30,end=localDay()){
 if(![7,30,90,365].includes(days))throw Error('invalid_period');
 const start=shiftDay(end,1-days),previousStart=shiftDay(start,-days);
 const records=state.records.filter(r=>r.petId===petId&&r.date.slice(0,10)>=previousStart&&r.date.slice(0,10)<=end).sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id));
 const current=records.filter(r=>r.date.slice(0,10)>=start),previous=records.filter(r=>r.date.slice(0,10)<start);
 const metrics={};
 for(const type of ['food','water','expense','weight']){
  const entries=current.filter(r=>r.type===type&&r.value!==null&&(type!=='expense'||(r.currency||'EUR')==='EUR')),before=previous.filter(r=>r.type===type&&r.value!==null&&(type!=='expense'||(r.currency||'EUR')==='EUR'));
  const sum=list=>list.length?list.reduce((total,r)=>total+r.value,0):null;
  const amounts=new Map();for(const r of entries){const day=r.date.slice(0,10);amounts.set(day,type==='weight'?r.value:(amounts.get(day)||0)+r.value);}
  const daily=Array.from({length:days},(_,i)=>{const day=shiftDay(start,i);return {day,value:amounts.get(day)??null};});
  const observed=daily.filter(x=>x.value!==null),value=type==='weight'?(observed.at(-1)?.value??null):sum(entries);
  const baseline=type==='weight'?(observed.length>=2?observed[0].value:null):sum(before);
  metrics[type]={value,count:entries.length,days:observed.length,daily,baseline,change:value===null||baseline===null?null:value-baseline,percent:value===null||baseline===null||baseline===0?null:(value-baseline)/baseline*100};
 }
 const completions=state.completions.filter(c=>c.petId===petId&&c.day>=start&&c.day<=end&&(!c.status||c.status==='taken'));
 const activeDays=new Set([...current.map(r=>r.date.slice(0,10)),...completions.map(c=>c.day)]).size;
 const categories=TYPES.map(type=>({type,count:current.filter(r=>r.type===type).length})).filter(x=>x.count).sort((a,b)=>b.count-a.count||TYPES.indexOf(a.type)-TYPES.indexOf(b.type));
 return {start,end,days,count:current.length,activeDays,completed:completions.length,metrics,categories};
}
// Empty buckets stay null; a measured zero stays zero. Never impute missing days.
export function bucketSeries(daily,max=12){
 const size=Math.ceil(daily.length/max),result=[];
 for(let i=0;i<daily.length;i+=size){const items=daily.slice(i,i+size),observed=items.filter(x=>x.value!==null);result.push({start:items[0].day,end:items.at(-1).day,value:observed.length?observed.reduce((sum,x)=>sum+x.value,0):null,observed:observed.length,total:items.length});}
 return result;
}
