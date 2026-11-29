import {empty,validate} from '../domain/core.js';
let dbPromise,revision,workspace;
const keys=space=>space==='guest'?{main:'main',revision:'revision',backup:'serverBackup'}:{main:`${space}:main`,revision:`${space}:revision`,backup:`${space}:serverBackup`};
function db(){return dbPromise??=new Promise((resolve,reject)=>{const req=indexedDB.open('catfamily',1);req.onupgradeneeded=()=>req.result.createObjectStore('state');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);req.onblocked=()=>reject(Error('blocked'));});}
export async function load(){
 const d=await db();return new Promise((resolve,reject)=>{const tx=d.transaction('state'),store=tx.objectStore('state');let state,space,rev;const pointer=store.get('activeWorkspace');pointer.onsuccess=()=>{space=pointer.result||'guest';const k=keys(space),snapshot=store.get(k.main),token=store.get(k.revision);snapshot.onsuccess=()=>{state=snapshot.result||empty();};token.onsuccess=()=>{rev=token.result||0;};};tx.oncomplete=()=>{try{validate(state);workspace=space;revision=rev;resolve(state);}catch(e){reject(e);}};tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(Error('aborted'));});
}
export async function switchWorkspace(userId){
 if(userId!==null&&!/^[a-f0-9-]{36}$/.test(userId))throw Error('invalid_account');
 const d=await db();await new Promise((resolve,reject)=>{const tx=d.transaction('state','readwrite');tx.objectStore('state').put(userId?`account:${userId}`:'guest','activeWorkspace');tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});return load();
}
// Every mutation also checks the active account, protecting stale tabs after switching users.
async function transaction(fn,write=true){
 if(workspace===undefined)await load();const expectedSpace=workspace,d=await db();return new Promise((resolve,reject)=>{
  const tx=d.transaction('state',write?'readwrite':'readonly'),store=tx.objectStore('state');let result,error;
  const pointer=store.get('activeWorkspace');pointer.onsuccess=()=>{if((pointer.result||'guest')!==expectedSpace){error=Error('write_conflict');tx.abort();return;}try{fn(store,keys(expectedSpace),value=>{result=value;},e=>{error=e;tx.abort();});}catch(e){error=e;tx.abort();}};
  tx.oncomplete=()=>resolve(result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(error||Error('aborted'));
 });
}
export async function save(s,{serverRestore}={}){
 validate(s);const snapshot=structuredClone(s),expected=revision;if(expected===undefined)throw Error('not_loaded');
 await transaction((store,k,done,abort)=>{const r=store.get(k.revision);r.onsuccess=()=>{if((r.result||0)!==expected){abort(Error('write_conflict'));return;}store.put(snapshot,k.main);store.put(expected+1,k.revision);const config=store.get(k.backup);config.onsuccess=()=>{if(serverRestore){store.put({enabled:true,...serverRestore,pending:null,status:'backedUp'},k.backup);}else if(config.result?.enabled){store.put({...config.result,pending:{id:crypto.randomUUID(),snapshot},status:'pending'},k.backup);}};};});revision=expected+1;
}
export async function backupConfig(){return transaction((store,k,done)=>{const r=store.get(k.backup);r.onsuccess=()=>done(r.result||{enabled:false});},false);}
export async function updateBackup(fn){return transaction((store,k,done,abort)=>{const r=store.get(k.backup);r.onsuccess=()=>{try{const result=fn(r.result||{enabled:false});store.put(result,k.backup);done(result);}catch(e){abort(e);}};});}
export async function enableBackup(){return transaction((store,k,done)=>{const r=store.get(k.backup);r.onsuccess=()=>{const old=r.result||{},snapshot=store.get(k.main);snapshot.onsuccess=()=>{const account=workspace.startsWith('account:');const token=account?undefined:old.token||Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join('');const result={...old,enabled:true,mode:account?'account':'legacy',...(account?{userId:workspace.slice(8)}:{token}),revision:old.revision||0,pending:{id:crypto.randomUUID(),snapshot:snapshot.result||empty()},status:'pending'};store.put(result,k.backup);done(result);};};});}
