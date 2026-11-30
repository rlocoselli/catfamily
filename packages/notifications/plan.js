import {isDue,localDay} from '../domain/core.js';
import {scheduledTimes,completionAt,occurrenceKey} from '../domain/planning.js';
// Release gate: keep false until device/reboot/DST/battery tests are recorded.
export const NATIVE_NOTIFICATIONS_VERIFIED=false;
export function notificationPlan(state,{now=new Date(),days=7,max=64}={}){
 const notifications=[],seen=new Set();
 for(let i=0;i<days;i++){
  const date=new Date(now.getFullYear(),now.getMonth(),now.getDate()+i,12),day=localDay(date);
  for(const task of state.tasks.filter(t=>isDue(t,day)))for(const time of scheduledTimes(task)){
   if(completionAt(state,task,day,time))continue;const[h,m]=time.split(':').map(Number),at=new Date(date.getFullYear(),date.getMonth(),date.getDate(),h,m);
   // Nonexistent DST wall times must never silently shift a medication reminder.
   if(at.getHours()!==h||at.getMinutes()!==m||at<=now)continue;
   const key=occurrenceKey(task,day,time);let id=2166136261;for(const c of key)id=Math.imul(id^c.charCodeAt(0),16777619);id=(id>>>0)%2147483646+1;
   if(seen.has(id))throw Error('notification_collision');seen.add(id);
   notifications.push({id,title:'CatFamily',body:task.title,schedule:{at},extra:{key}});
  }
 }
 return notifications.sort((a,b)=>a.schedule.at-b.schedule.at).slice(0,max);
}
export async function synchronizeNotifications(plugin,state,options={}){
 if(!NATIVE_NOTIFICATIONS_VERIFIED)throw Error('nativeUnverified');
 const permission=await plugin.checkPermissions();if(permission.display!=='granted')throw Error('nativePermission');
 const old=await plugin.getPending();if(old.notifications.length)await plugin.cancel({notifications:old.notifications.map(({id})=>({id}))});
 const notifications=notificationPlan(state,options);if(notifications.length)await plugin.schedule({notifications});return notifications.length;
}
