export const CURRENCIES=['EUR','BRL','USD','GBP','CHF','CAD'];
export const EXPENSE_CATEGORIES=['food','veterinary','medication','vaccine','grooming','litter','toys','insurance','transport','caregiver','other'];
export const PROFILE_FIELDS=['sex','color','microchip','passport','adoption','sterilized','environment','allergies','conditions','bloodType','veterinarian','clinic','phone','email','emergency'];
export const scheduledTimes=t=>t.times||[t.time];
export const occurrenceKey=(t,day,time=t.time)=>time===(t.occurrenceTime||t.time)?`${t.id}:${day}`:`${t.id}:${day}:${time}`;
export const completionAt=(state,t,day,time=t.time)=>state.completions.find(c=>c.id===occurrenceKey(t,day,time));
export function validatePlanning(s,validDay){
 const fail=()=>{throw Error('invalid_backup');},text=(v,n=1000)=>typeof v==='string'&&v.length<=n;
 for(const p of s.pets)if(p.profile!==undefined){if(!p.profile||Array.isArray(p.profile)||typeof p.profile!=='object')fail();for(const[k,v]of Object.entries(p.profile))if(!PROFILE_FIELDS.includes(k)||!text(v)||k==='adoption'&&v&&!validDay(v))fail();}
 for(const t of s.tasks){if(t.occurrenceTime!==undefined&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(t.occurrenceTime))fail();}for(const t of s.tasks)if(t.times!==undefined){if(!Array.isArray(t.times)||!t.times.length||t.times.length>12||t.times[0]!==t.time||new Set(t.times).size!==t.times.length||!t.times.every(x=>/^([01]\d|2[0-3]):[0-5]\d$/.test(x)))fail();}
 for(const c of s.completions){if(c.status!==undefined&&!['taken','partial','missed'].includes(c.status))fail();for(const k of ['actor','notes','taskTitle','instructions'])if(c[k]!==undefined&&!text(c[k],4000))fail();if(c.time!==undefined&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(c.time))fail();}
 for(const r of s.records){if(r.currency!==undefined&&!CURRENCIES.includes(r.currency))fail();if(r.category!==undefined&&!EXPENSE_CATEGORIES.includes(r.category))fail();}
 if(s.expensePlans!==undefined){if(!Array.isArray(s.expensePlans)||s.expensePlans.length>500||new Set(s.expensePlans.map(x=>x?.id)).size!==s.expensePlans.length)fail();for(const p of s.expensePlans)if(!p||!text(p.id,80)||!p.id||!s.pets.some(x=>x.id===p.petId)||!text(p.title,160)||!p.title.trim()||!validDay(p.start)||p.end!==undefined&&(!text(p.end,10)||p.end&&(!validDay(p.end)||p.end<p.start))||!CURRENCIES.includes(p.currency)||!EXPENSE_CATEGORIES.includes(p.category)||!Number.isSafeInteger(p.value)||p.value<0||typeof p.archived!=='boolean')fail();}
 if(s.settings.budgets!==undefined){if(!s.settings.budgets||typeof s.settings.budgets!=='object'||Array.isArray(s.settings.budgets))fail();for(const[k,v]of Object.entries(s.settings.budgets))if(!s.pets.some(p=>CURRENCIES.some(c=>k===p.id+':'+c))||!Number.isSafeInteger(v)||v<0)fail();}
}
export function financeSummary(state,{petId,currency='EUR',month}){
 const rows=state.records.filter(r=>r.type==='expense'&&(!petId||r.petId===petId)&&(r.currency||'EUR')===currency&&r.date.startsWith(month));
 const categories=Object.fromEntries(EXPENSE_CATEGORIES.map(k=>[k,0])),pets={};let total=0;
 for(const r of rows){const v=r.value||0;total+=v;categories[r.category||'other']+=v;pets[r.petId]=(pets[r.petId]||0)+v;}
 return {total,known:rows.filter(r=>r.value!==null).length,unknown:rows.filter(r=>r.value===null).length,categories,pets,records:rows,budget:petId?state.settings.budgets?.[petId+':'+currency]??null:null};
}
export function plannedExpense(plan,month){
 if(!/^\d{4}-\d{2}$/.test(month)||month<plan.start.slice(0,7)||plan.end&&month>plan.end.slice(0,7)||plan.archived)return null;
 const last=new Date(Number(month.slice(0,4)),Number(month.slice(5,7)),0).getDate(),day=Math.min(Number(plan.start.slice(8)),last),date=month+'-'+String(day).padStart(2,'0');
 if(date<plan.start||plan.end&&date>plan.end)return null;
 return {id:`expense-plan:${plan.id}:${month}`,petId:plan.petId,type:'expense',title:plan.title,date:date+'T12:00',value:plan.value,currency:plan.currency,category:plan.category,notes:''};
}
