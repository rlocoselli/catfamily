import {empty,validate} from '../domain/core.js';
let dbPromise, revision;
function db(){return dbPromise??=new Promise((resolve,reject)=>{const req=indexedDB.open('catfamily',1);req.onupgradeneeded=()=>req.result.createObjectStore('state');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);req.onblocked=()=>reject(Error('blocked'));});}
// Revision metadata stays outside schema v1, so existing records/backups remain readable.
export async function load(){
  const d=await db();
  return new Promise((resolve,reject)=>{
    const tx=d.transaction('state'), store=tx.objectStore('state');
    const snapshot=store.get('main'), token=store.get('revision');
    tx.oncomplete=()=>{try{const state=snapshot.result?validate(snapshot.result):empty();revision=token.result??0;resolve(state);}catch(e){reject(e);}};
    tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('aborted'));
  });
}
export async function save(s,{serverRestore}={}){
  validate(s);
  // Clone before awaiting: callers cannot alter the data while the transaction opens.
  const snapshot=structuredClone(s), expected=revision;
  if(expected===undefined)throw Error('not_loaded');
  const d=await db();
  return new Promise((resolve,reject)=>{
    const tx=d.transaction('state','readwrite'), store=tx.objectStore('state');
    let conflict=false;
    const request=store.get('revision');
    request.onsuccess=()=>{
      if((request.result??0)!==expected){conflict=true;tx.abort();return;}
      store.put(snapshot,'main');store.put(expected+1,'revision');
      const config=store.get('serverBackup');
      config.onsuccess=()=>{
        if(serverRestore){store.put({enabled:true,token:serverRestore.token,revision:serverRestore.revision,pending:null,status:'backedUp'},'serverBackup');}
        else if(config.result?.enabled){store.put({...config.result,pending:{id:crypto.randomUUID(),snapshot},status:'pending'},'serverBackup');}
      };
    };
    tx.oncomplete=()=>{revision=expected+1;resolve();};
    tx.onerror=()=>reject(tx.error);
    tx.onabort=()=>reject(Error(conflict?'write_conflict':'aborted'));
  });
}

export async function backupConfig(){
 const d=await db();return new Promise((resolve,reject)=>{const r=d.transaction('state').objectStore('state').get('serverBackup');r.onsuccess=()=>resolve(r.result||{enabled:false});r.onerror=()=>reject(r.error);});
}
export async function updateBackup(fn){
 const d=await db();return new Promise((resolve,reject)=>{
  const tx=d.transaction('state','readwrite'),store=tx.objectStore('state');let result;
  const r=store.get('serverBackup');r.onsuccess=()=>{try{result=fn(r.result||{enabled:false});store.put(result,'serverBackup');}catch{tx.abort();}};
  tx.oncomplete=()=>resolve(result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(Error('backup_config'));
 });
}
export async function enableBackup(){
 const d=await db();return new Promise((resolve,reject)=>{
  const tx=d.transaction('state','readwrite'),store=tx.objectStore('state');let result;
  const r=store.get('serverBackup');r.onsuccess=()=>{
   const old=r.result||{},snapshot=store.get('main');snapshot.onsuccess=()=>{
    const token=old.token||Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join('');
    result={...old,enabled:true,token,revision:old.revision||0,pending:{id:crypto.randomUUID(),snapshot:snapshot.result||empty()},status:'pending'};store.put(result,'serverBackup');
   };
  };
  tx.oncomplete=()=>resolve(result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(Error('backup_config'));
 });
}
