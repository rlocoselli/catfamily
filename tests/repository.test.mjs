import test from 'node:test';
import assert from 'node:assert/strict';
import {indexedDB} from 'fake-indexeddb';
import {empty,complete} from '../packages/domain/core.js';
globalThis.indexedDB=indexedDB;
let moduleId=0;
const client=()=>import(`../packages/database/repository.js?client=${++moduleId}`);
const fixture=()=>{const s=empty();s.pets.push({id:'p',name:'Miko',breed:'',birth:'',notes:'',archived:false});s.tasks.push({id:'t',petId:'p',title:'Prescribed care',kind:'medication',repeat:'daily',start:'2026-01-01',end:'',time:'08:00',notes:'',archived:false});return s;};
test('legacy snapshot upgrades non-destructively; stale saves and restores abort',async()=>{
 const d=await new Promise((resolve,reject)=>{const r=indexedDB.open('catfamily',1);r.onupgradeneeded=()=>r.result.createObjectStore('state');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
 const legacy=fixture();
 await new Promise((resolve,reject)=>{const tx=d.transaction('state','readwrite');tx.objectStore('state').put(legacy,'main');tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});
 const a=await client(),b=await client();
 const first=await a.load(),stale=await b.load();assert.deepEqual(first,legacy);
 complete(first,first.tasks[0],'2026-01-01');await a.save(first);
 stale.pets[0].notes='stale edit';
 await assert.rejects(b.save(stale),/write_conflict/);
 await assert.rejects(b.save(empty()),/write_conflict/);
 const fresh=await b.load();assert.equal(fresh.completions.length,1);assert.equal(fresh.pets[0].notes,'');
 fresh.pets[0].notes='after reload';await b.save(fresh);
 assert.deepEqual((await a.load()).completions,first.completions);
});
test('simultaneous writers commit only once; invalid state cannot replace committed data',async()=>{
 const a=await client(),b=await client();const left=await a.load(),right=await b.load();
 left.pets[0].name='Left';right.pets[0].name='Right';
 const results=await Promise.allSettled([a.save(left),b.save(right)]);
 assert.equal(results.filter(x=>x.status==='fulfilled').length,1);
 assert.equal(results.filter(x=>x.status==='rejected'&&x.reason.message==='write_conflict').length,1);
 const committed=await a.load();await assert.rejects(a.save({...committed,pets:[]}),/invalid_backup/);
 assert.deepEqual(await a.load(),committed);
});
test('a client must load a revision before saving',async()=>{
 const c=await client();await assert.rejects(c.save(empty()),/not_loaded/);
});
test('large offline history round-trips with archived pet and administration intact',async()=>{
 const c=await client();await c.load();const state=fixture();state.pets[0].archived=true;
 state.records=Array.from({length:2000},(_,i)=>({id:`r-${i}`,petId:'p',type:'food',title:`Entry ${i}`,date:'2026-01-01T12:00',value:10,notes:''}));
 complete(state,state.tasks[0],'2026-01-01');await c.save(state);
 const restarted=await client();assert.deepEqual(await restarted.load(),state);
});
test('server backup is opt-in; local save queues durably and retries the same request id',async()=>{
 const c=await client();await c.load();assert.equal((await c.backupConfig()).enabled,false);
 await c.enableBackup();let config=await c.backupConfig();assert.match(config.token,/^[a-f0-9]{64}$/);
 const originalFetch=globalThis.fetch;let sent=[];
 const {flushBackup}=await import('../packages/sync/backup.js');
 try{
  globalThis.fetch=async(url,options)=>{sent.push(JSON.parse(options.body).requestId);throw Error('network');};
  await flushBackup();assert((await c.backupConfig()).pending);
  globalThis.fetch=async(url,options)=>{sent.push(JSON.parse(options.body).requestId);return {ok:true,json:async()=>({revision:1})};};
  await flushBackup();assert.equal(sent[0],sent[1]);assert.equal((await c.backupConfig()).pending,null);
  const s=await c.load();s.pets[0].notes='queued offline';await c.save(s);config=await c.backupConfig();assert.equal(config.pending.snapshot.pets[0].notes,'queued offline');
  await c.updateBackup(v=>({...v,enabled:false}));const count=sent.length;await flushBackup();assert.equal(sent.length,count);assert.deepEqual(await c.load(),s);
 }finally{globalThis.fetch=originalFetch;await c.updateBackup(v=>({...v,enabled:false}));}
});
test('an upload finishing cannot discard a newer queued local save; conflicts retain the queue',async()=>{
 const c=await client();await c.load();await c.enableBackup();
 const originalFetch=globalThis.fetch;const {flushBackup}=await import('../packages/sync/backup.js');
 let release,started;const ready=new Promise(resolve=>{started=resolve;});let calls=0;
 try{
  globalThis.fetch=async()=>{calls++;if(calls===1){started();return new Promise(resolve=>{release=()=>resolve({ok:true,json:async()=>({revision:2})});});}return {ok:true,json:async()=>({revision:3})};};
  const upload=flushBackup();await ready;const s=await c.load();s.pets[0].notes='new edit during upload';await c.save(s);release();await upload;
  assert.equal(calls,2);assert.equal((await c.backupConfig()).revision,3);assert.equal((await c.backupConfig()).pending,null);
  s.pets[0].notes='conflicting edit';await c.save(s);globalThis.fetch=async()=>({ok:false,status:409});await flushBackup();
  const config=await c.backupConfig();assert.equal(config.status,'serverConflict');assert.equal(config.pending.snapshot.pets[0].notes,'conflicting edit');assert.deepEqual(await c.load(),s);
 }finally{globalThis.fetch=originalFetch;await c.updateBackup(v=>({...v,enabled:false}));}
});
test('account workspaces isolate local state and reject stale account/tab writes',async()=>{
 const c=await client(),stale=await client();const guest=await c.load();await stale.load();const first='11111111-1111-4111-8111-111111111111',second='22222222-2222-4222-8222-222222222222';
 try{const a=await c.switchWorkspace(first);assert.equal(a.pets.length,0);a.pets.push({id:'a',name:'Account A',breed:'',birth:'',notes:'',archived:false});await c.save(a);await assert.rejects(stale.save(guest),/write_conflict/);await c.enableBackup();assert.equal((await c.backupConfig()).mode,'account');assert.equal((await c.backupConfig()).token,undefined);assert.equal((await c.switchWorkspace(second)).pets.length,0);assert.deepEqual(await c.switchWorkspace(first),a);}finally{assert.deepEqual(await c.switchWorkspace(null),guest);}
});
