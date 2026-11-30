import {PROFILE_FIELDS} from '../domain/planning.js';
import {CARE_FIELDS,validCare} from '../domain/care.js';
import {validMedia} from '../domain/media.js';
import {localDay,validDay} from '../domain/core.js';
import {dayNumber} from '../analytics/summary.js';
const groups={overview:null,health:['health','vaccine','medication','weight','appointment'],feeding:['food','water','litter'],finance:['expense']};
export const reportKinds=Object.keys(groups);
export function buildReport(state,{petId,kind='overview',start,end,includeNotes=false,includeMedia=false,excludeRecords=[]},today=localDay()){
 if(!reportKinds.includes(kind)||!validDay(start)||!validDay(end)||start>end||end>today||dayNumber(end)-dayNumber(start)>365)throw Error('reportInvalidPeriod');
 const pet=state.pets.find(p=>p.id===petId);if(!pet)throw Error('noPet');
 const records=state.records.filter(r=>r.petId===petId&&!excludeRecords.includes(r.id)&&r.date.slice(0,10)>=start&&r.date.slice(0,10)<=end&&(!groups[kind]||groups[kind].includes(r.type))).map(r=>({id:r.id,petId:r.petId,type:r.type,date:r.date,title:r.title,value:r.value,...(r.type==='expense'?{currency:r.currency||'EUR',category:r.category||'other'}:{}),notes:includeNotes?r.notes:'',...(includeNotes&&validCare(r.care)?{care:Object.fromEntries(CARE_FIELDS.filter(k=>r.care[k]).map(k=>[k,r.care[k]]))}:{}),...(includeMedia?{attachments:(r.attachments||[]).filter(m=>validMedia(m)).map(m=>({name:m.name,type:m.type,data:m.data}))}:{})})).sort((a,b)=>b.date.localeCompare(a.date));
 const tasks=new Map(state.tasks.filter(t=>t.petId===petId).map(t=>[t.id,t]));
 const completions=['overview','health'].includes(kind)?state.completions.filter(c=>c.petId===petId&&c.day>=start&&c.day<=end&&(kind==='overview'||tasks.get(c.taskId)?.kind==='medication')).map(c=>({day:c.day,at:c.at,title:c.taskTitle||tasks.get(c.taskId)?.title||'',kind:tasks.get(c.taskId)?.kind||'care',status:c.status||'taken',actor:includeNotes?c.actor||'':'',notes:includeNotes?[c.instructions??tasks.get(c.taskId)?.notes,c.notes].filter(Boolean).join('\n'):''})).sort((a,b)=>b.at.localeCompare(a.at)):[];
 const measures={};for(const type of ['weight','food','water','expense']){const entries=records.filter(r=>r.type===type&&r.value!==null&&(type!=='expense'||(r.currency||'EUR')==='EUR'));measures[type]=entries.length?(type==='weight'?entries[0].value:entries.reduce((sum,r)=>sum+r.value,0)):null;}
 // Explicit public projection: no account identity, session, capability or recovery metadata.
 return {kind,start,end,includeNotes,includeMedia,pet:{name:pet.name,breed:pet.breed,birth:pet.birth,notes:includeNotes?pet.notes:'',...(includeNotes&&pet.profile?{profile:Object.fromEntries(PROFILE_FIELDS.filter(k=>pet.profile[k]).map(k=>[k,pet.profile[k]]))}:{}),...(includeMedia&&validMedia(pet.photo,{photo:true})?{photo:{name:pet.photo.name,type:pet.photo.type,data:pet.photo.data}}:{})},records,completions,measures};
}
