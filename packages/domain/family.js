import {empty,validate} from './core.js';
// A care board contains only explicitly selected pets and prescribed tasks.
// No financial records, attachments, microchips or owner contact profiles.
export function careBoard(snapshot,petIds){
 validate(snapshot);if(!Array.isArray(petIds)||!petIds.length||petIds.some(id=>!snapshot.pets.some(p=>p.id===id)))throw Error('invalid_pets');
 const s=empty();s.pets=snapshot.pets.filter(p=>petIds.includes(p.id)).map(p=>({id:p.id,name:p.name,breed:'',birth:'',notes:'',archived:p.archived}));
 s.tasks=snapshot.tasks.filter(t=>petIds.includes(t.petId)).map(t=>({id:t.id,petId:t.petId,title:t.title,kind:t.kind,repeat:t.repeat,start:t.start,end:t.end,time:t.time,notes:t.notes,archived:t.archived,...(t.times?{times:[...t.times]}:{}),...(t.occurrenceTime?{occurrenceTime:t.occurrenceTime}:{})}));
 const ids=new Set(s.tasks.map(t=>t.id));s.completions=snapshot.completions.filter(c=>ids.has(c.taskId)).map(c=>Object.fromEntries(['id','taskId','petId','day','at','time','status','actor','notes','taskTitle','instructions'].filter(k=>c[k]!==undefined).map(k=>[k,c[k]])));return validate(s);
}
