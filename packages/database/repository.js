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
export async function save(s){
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
    };
    tx.oncomplete=()=>{revision=expected+1;resolve();};
    tx.onerror=()=>reject(tx.error);
    tx.onabort=()=>reject(Error(conflict?'write_conflict':'aborted'));
  });
}
