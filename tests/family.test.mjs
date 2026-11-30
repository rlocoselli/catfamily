import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {randomUUID,createHash} from 'node:crypto';
import {PGlite} from '@electric-sql/pglite';
import {handleFamily} from '../backend/family.js';
import {empty,localDay} from '../packages/domain/core.js';
test('PostgreSQL family boards enforce isolation, role authorization, invites, idempotency, conflicts and revocation',async()=>{
 const db=new PGlite();await db.exec(await readFile('backend/migrations.sql','utf8'));
 const query=async(sql,args)=>{const r=await db.query(sql,args);return {...r,rowCount:r.rows.length||r.affectedRows||0};};
 const pool={query,connect:async()=>({query,release(){}})};
 const users=[];for(let i=0;i<4;i++){const id=randomUUID(),token=String(i+1).repeat(64),key=String(i+5).repeat(64);await query('INSERT INTO backup_vaults(capability_hash) VALUES($1)',[key]);await query('INSERT INTO app_users(id,email,password_hash,recovery_hash,backup_key) VALUES($1,$2,$3,$4,$5)',[id,`u${i}@example.test`,'not-used','not-used',key]);await query("INSERT INTO app_sessions(token_hash,user_id,expires_at) VALUES($1,$2,now()+interval '1 day')",[createHash('sha256').update(token).digest('hex'),id]);users.push({id,token});}
 const call=(who,path='',data)=>handleFamily(pool,{url:'/api/v1/family'+(path?'/'+path:''),method:data?'POST':'GET',headers:{cookie:'catfamily_session='+users[who].token,'x-catfamily-account':users[who].id,'x-catfamily-request':'1','content-type':'application/json'}},async()=>data);
 try{
  const s=empty(),day=localDay();s.pets=[{id:'p',name:'Miko',breed:'',birth:'',notes:'SECRET',archived:false,profile:{microchip:'SECRET'}}];s.tasks=[{id:'t',petId:'p',title:'Care',kind:'medication',repeat:'daily',start:day,end:'',time:'08:00',notes:'Prescribed',archived:false}];
  const board=await call(0,'create',{name:'Family',snapshot:s,petIds:['p']});await assert.rejects(call(1,board.id),e=>e.status===403);assert.equal((await call(1)).boards.length,0);
  const invitation=await call(0,board.id+'/invite',{role:'caregiver'});await call(1,'accept',{token:invitation.token});await assert.rejects(call(2,'accept',{token:invitation.token}),/invalid_invite/);
  const read=await call(1,board.id);assert(!JSON.stringify(read).includes('SECRET'));assert.equal(read.role,'caregiver');await assert.rejects(call(1,board.id+'/invite',{role:'viewer'}),e=>e.status===403);
  const viewer=await call(0,board.id+'/invite',{role:'viewer'});await call(2,'accept',{token:viewer.token});const event={taskId:'t',time:'08:00',day,status:'partial',notes:'Owner report',revision:1,requestId:randomUUID()};
  await assert.rejects(call(2,board.id+'/complete',event),e=>e.status===403);await call(1,board.id+'/complete',event);assert.equal((await call(1,board.id+'/complete',event)).revision,2);
  await assert.rejects(call(1,board.id+'/complete',{...event,notes:'changed'}),e=>e.status===409);await assert.rejects(call(0,board.id+'/complete',{...event,requestId:randomUUID()}),e=>e.status===409);
  const updated=await call(0,board.id);assert.equal(updated.snapshot.completions[0].actor,'u1@example.test');assert.equal(updated.snapshot.completions[0].status,'partial');
  await call(0,board.id+'/revoke',{userId:users[1].id});await assert.rejects(call(1,board.id),e=>e.status===403);await assert.rejects(call(1,board.id+'/complete',{...event,revision:2}),e=>e.status===403);assert.equal((await call(2,board.id)).revision,2);
  await assert.rejects(call(0,board.id+'/revoke',{userId:users[0].id}),/invalid_member/);
  const expired=await call(0,board.id+'/invite',{role:'viewer'});await query("UPDATE family_invites SET expires_at=now()-interval '1 second' WHERE token_hash=$1",[createHash('sha256').update(expired.token).digest('hex')]);await assert.rejects(call(3,'accept',{token:expired.token}),/invalid_invite/);
 }finally{await db.close();}
});
