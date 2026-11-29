import {backupConfig,updateBackup} from '../database/repository.js';
import {validate} from '../domain/core.js';
let running=false;
const changed=()=>{if(typeof window!=='undefined')window.dispatchEvent(new Event('backup-status'));};
export async function flushBackup(){
 if(running)return;running=true;
 try{
  // A persisted queue survives reloads. Each item keeps its idempotency key on retries.
  for(let count=0;count<5;count++){
   const config=await backupConfig();if(!config.enabled||!config.pending||config.status==='serverConflict')return;
   const item=config.pending;
   try{
    const response=await fetch('/api/v1/backup',{method:'PUT',headers:{Authorization:`Bearer ${config.token}`,'Content-Type':'application/json','If-Match':String(config.revision)},body:JSON.stringify({requestId:item.id,snapshot:item.snapshot}),credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(15000)});
    if(!response.ok)throw Error(response.status===409?'serverConflict':'serverUnavailable');
    const data=await response.json();if(!Number.isSafeInteger(data.revision)||data.revision<1)throw Error('serverUnavailable');
    await updateBackup(current=>{
     if(!current.enabled||current.token!==config.token||current.revision>data.revision)return current;
     return {...current,revision:data.revision,pending:current.pending?.id===item.id?null:current.pending,status:current.pending?.id===item.id?'backedUp':'pending'};
    });changed();
   }catch(e){await updateBackup(current=>current.enabled&&current.token===config.token&&current.revision===config.revision?{...current,status:e.message==='serverConflict'?'serverConflict':'serverUnavailable'}:current);changed();return;}
  }
 }finally{running=false;}
}
export async function readServerBackup(token){
 if(!/^[a-f0-9]{64}$/.test(token))throw Error('invalidKey');
 const response=await fetch('/api/v1/backup',{headers:{Authorization:`Bearer ${token}`},credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(15000)});
 if(!response.ok)throw Error('serverUnavailable');const data=await response.json();validate(data.snapshot);
 if(!Number.isSafeInteger(data.revision)||data.revision<1)throw Error('serverUnavailable');return data;
}
