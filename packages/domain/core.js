import {validatePlanning,scheduledTimes,occurrenceKey} from './planning.js';
import {validCare} from './care.js';
import {validateStateMedia} from './media.js';
export const VERSION=1;
export const TYPES=['health','vaccine','medication','food','water','litter','weight','grooming','behavior','expense','appointment'];
export const id=()=>crypto.randomUUID();
export const localDay=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export const localTime=(d=new Date())=>`${localDay(d)}T${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
export const empty=()=>({version:VERSION,pets:[],records:[],tasks:[],completions:[],settings:{lang:'pt-BR',dark:false}});
export function validDay(v){if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;const d=new Date(v+'T12:00:00Z');return !isNaN(d)&&d.toISOString().slice(0,10)===v;}
export function isDue(task,day){
 if(task.archived||!validDay(day)||day<task.start||(task.end&&day>task.end))return false;
 if(task.repeat==='daily')return true;
 if(task.repeat==='once')return day===task.start;
 const start=new Date(task.start+'T12:00:00Z'),date=new Date(day+'T12:00:00Z');
 if(task.repeat==='weekly')return Math.round((date-start)/86400000)%7===0;
 const last=new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth()+1,0)).getUTCDate();
 const match=date.getUTCDate()===Math.min(start.getUTCDate(),last);
 return match&&(task.repeat==='monthly'||task.repeat==='yearly'&&date.getUTCMonth()===start.getUTCMonth());
}
export const occurrence=(taskId,day)=>`${taskId}:${day}`;
export function complete(state,task,day,at=new Date().toISOString(),options={}){
 if(!isDue(task,day))throw Error('not_due');const time=options.time||task.time;
 if(!scheduledTimes(task).includes(time))throw Error('not_due');
 const key=occurrenceKey(task,day,time);if(state.completions.some(x=>x.id===key))return false;
 const status=options.status||'taken';if(!['taken','partial','missed'].includes(status))throw Error('invalid_status');
 state.completions.push({id:key,taskId:task.id,petId:task.petId,day,at,time,status,actor:options.actor||'',notes:options.notes||'',taskTitle:task.title,instructions:task.notes});return true;
}
export function validate(s){const fail=()=>{throw Error('invalid_backup')};const str=(v,max=4000)=>typeof v==='string'&&v.length<=max;const finite=v=>typeof v==='number'&&Number.isFinite(v);if(!s||s.version!==VERSION||!s.settings||!['pt-BR','fr','en','es','it','de'].includes(s.settings.lang)||typeof s.settings.dark!=='boolean')fail();for(const k of ['pets','records','tasks','completions']){if(!Array.isArray(s[k])||s[k].length>50000)fail();const seen=new Set();for(const v of s[k]){if(!v||!str(v.id,150)||!v.id||seen.has(v.id))fail();seen.add(v.id);}}const pets=new Set(s.pets.map(x=>x.id));for(const p of s.pets){if(!str(p.name,100)||!p.name.trim()||!str(p.breed,100)||!str(p.notes)||!str(p.birth,10)||(p.birth&&!validDay(p.birth))||typeof p.archived!=='boolean')fail();}for(const r of s.records){if(!pets.has(r.petId)||!TYPES.includes(r.type)||!str(r.title,160)||!r.title.trim()||!str(r.notes)||!str(r.date,16)||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(r.date)||!validDay(r.date.slice(0,10))||Number(r.date.slice(11,13))>23||Number(r.date.slice(14,16))>59||!(r.value===null||finite(r.value)&&r.value>=0)||r.type==='weight'&&!(r.value>0)||r.type==='expense'&&r.value!==null&&!Number.isSafeInteger(r.value))fail();}const tasks=new Map(s.tasks.map(x=>[x.id,x]));for(const t of s.tasks){if(!pets.has(t.petId)||!str(t.title,160)||!t.title.trim()||!str(t.notes)||!['care','medication'].includes(t.kind)||!['daily','once','weekly','monthly','yearly'].includes(t.repeat)||!validDay(t.start)||!str(t.end,10)||(t.end&&(!validDay(t.end)||t.end<t.start))||!/^([01]\d|2[0-3]):[0-5]\d$/.test(t.time)||typeof t.archived!=='boolean')fail();}for(const c of s.completions){const t=tasks.get(c.taskId);if(!t||t.petId!==c.petId||!validDay(c.day)||c.id!==occurrenceKey(t,c.day,c.time||t.occurrenceTime||t.time)||!str(c.at,40)||isNaN(Date.parse(c.at)))fail();}for(const r of s.records)if(r.care!==undefined&&!validCare(r.care))fail();validateStateMedia(s);validatePlanning(s,validDay);return s;}
export function csv(records){const quote=v=>'"'+String(v??'').replace(/^[\s]*[=+\-@\t\r]/,"'$&").replaceAll('"','""')+'"';return [['type','date','title','value','notes','currency','category'],...records.map(r=>[r.type,r.date,r.title,r.type==='expense'&&r.value!==null?(r.value/100).toFixed(2):r.value,r.notes,r.type==='expense'?(r.currency||'EUR'):'',r.category||''])].map(row=>row.map(quote).join(',')).join('\r\n');}
