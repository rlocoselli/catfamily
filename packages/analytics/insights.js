import {isDue,localTime,validDay} from '../domain/core.js';
import {scheduledTimes,completionAt} from '../domain/planning.js';
import {shiftDay} from './summary.js';

// Read-only organizational hints, not health assessment. No network or inferred measurements.
export function localInsights(state,petId,now=localTime()){
 const day=now.slice(0,10),time=now.slice(11,16);
 if(!validDay(day)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))throw Error('invalid_time');
 if(!state.pets.some(p=>p.id===petId&&!p.archived))return [];
 const start=shiftDay(day,-6),records=state.records.filter(r=>r.petId===petId&&r.date<=now),recent=records.filter(r=>r.date.slice(0,10)>=start),hints=[];
 const appointment=state.records.filter(r=>r.petId===petId&&r.type==='appointment'&&r.date>=now&&r.date.slice(0,10)<=shiftDay(day,7)).sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id))[0];
 if(appointment)hints.push({code:'appointment',action:'reports',facts:{date:appointment.date}});
 const pending=state.tasks.filter(task=>task.petId===petId&&isDue(task,day)).reduce((count,task)=>count+scheduledTimes(task).filter(t=>t<=time&&!completionAt(state,task,day,t)).length,0);
 if(pending)hints.push({code:'pending',action:'agenda',facts:{count:pending,date:day}});
 const water=recent.filter(r=>r.type==='water');
 if(water.length&&water.every(r=>r.value===null))hints.push({code:'water',action:'water',facts:{count:water.length,start,end:day}});
 const weights=records.filter(r=>r.type==='weight'&&r.date.slice(0,10)>=shiftDay(day,-29)&&Number.isFinite(r.value));
 const weightDays=new Set(weights.map(r=>r.date.slice(0,10))).size;
 if(weightDays>=2)hints.push({code:'weight',action:'stats',facts:{count:weightDays,start:shiftDay(day,-29),end:day}});
 if(!hints.length)hints.push(recent.length?{code:'history',action:'reports',facts:{count:recent.length,days:new Set(recent.map(r=>r.date.slice(0,10))).size,start,end:day}}:{code:'start',action:'add',facts:{start,end:day}});
 return hints.slice(0,3);
}
