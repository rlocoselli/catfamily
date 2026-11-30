import {randomUUID,randomBytes,createHash} from 'node:crypto';
import {sessionUser} from './auth.js';
import {validate,complete,localDay} from '../packages/domain/core.js';
import {careBoard} from '../packages/domain/family.js';
const hash=s=>createHash('sha256').update(s).digest('hex');
const failure=(status,message)=>Object.assign(Error(message),{status});
const uuid=s=>typeof s==='string'&&/^[a-f0-9-]{36}$/.test(s);
export async function handleFamily(pool,req,readBody){
 const user=await sessionUser(pool,req);if(!user)throw failure(401,'unauthorized');
 if(req.headers['x-catfamily-account']!==user.id)throw failure(403,'account_changed');
 const path=req.url.split('/').filter(Boolean),action=path[3];
 if(req.method==='GET'&&path.length===3)return {boards:(await pool.query('SELECT b.id,b.name,b.revision,m.role FROM family_boards b JOIN family_members m ON m.board_id=b.id WHERE m.user_id=$1 ORDER BY b.created_at',[user.id])).rows};
 if(req.method==='GET'&&uuid(action)&&path.length===4){const result=await pool.query('SELECT b.id,b.name,b.revision,b.snapshot,m.role FROM family_boards b JOIN family_members m ON m.board_id=b.id WHERE b.id=$1 AND m.user_id=$2',[action,user.id]);if(!result.rowCount)throw failure(403,'forbidden');return result.rows[0];}
 if(req.method!=='POST'||req.headers['x-catfamily-request']!=='1'||!req.headers['content-type']?.startsWith('application/json'))throw failure(403,'csrf');
 const data=await readBody(req),client=await pool.connect();
 try{await client.query('BEGIN');let result;
  if(action==='create'){
   if(typeof data.name!=='string'||!data.name.trim()||data.name.length>100)throw failure(400,'invalid_name');
   let snapshot;try{snapshot=careBoard(data.snapshot,data.petIds);}catch{throw failure(400,'invalid_snapshot');}
   await client.query('SELECT id FROM app_users WHERE id=$1 FOR UPDATE',[user.id]);const count=await client.query('SELECT id FROM family_boards WHERE owner_id=$1 FOR UPDATE',[user.id]);if(count.rowCount>=20)throw failure(400,'board_limit');
   const id=randomUUID();await client.query('INSERT INTO family_boards(id,owner_id,name,snapshot) VALUES($1,$2,$3,$4)',[id,user.id,data.name.trim(),JSON.stringify(snapshot)]);await client.query("INSERT INTO family_members(board_id,user_id,role) VALUES($1,$2,'owner')",[id,user.id]);result={id};
  }else if(action==='accept'){
   if(!/^[a-f0-9]{64}$/.test(data.token||''))throw failure(400,'invalid_invite');
   const invite=(await client.query('SELECT * FROM family_invites WHERE token_hash=$1 FOR UPDATE',[hash(data.token)])).rows[0];
   if(!invite||invite.used_by||new Date(invite.expires_at)<=new Date())throw failure(400,'invalid_invite');
   await client.query('INSERT INTO family_members(board_id,user_id,role) VALUES($1,$2,$3) ON CONFLICT DO NOTHING',[invite.board_id,user.id,invite.role]);await client.query('UPDATE family_invites SET used_by=$2 WHERE token_hash=$1',[hash(data.token),user.id]);result={id:invite.board_id};
  }else{
   if(!uuid(action))throw failure(404,'not_found');
   const board=(await client.query('SELECT * FROM family_boards WHERE id=$1 FOR UPDATE',[action])).rows[0];
   const membership=(await client.query('SELECT role FROM family_members WHERE board_id=$1 AND user_id=$2',[action,user.id])).rows[0];if(!board||!membership)throw failure(403,'forbidden');
   const op=path[4];
   if(op==='invite'&&membership.role==='owner'){
    await client.query('DELETE FROM family_invites WHERE expires_at<=now()');if((await client.query('SELECT token_hash FROM family_invites WHERE board_id=$1 AND used_by IS NULL',[action])).rowCount>=50)throw failure(429,'invite_limit');if(!['caregiver','viewer'].includes(data.role))throw failure(400,'invalid_role');const token=randomBytes(32).toString('hex');await client.query("INSERT INTO family_invites(token_hash,board_id,role,expires_at) VALUES($1,$2,$3,now()+interval '48 hours')",[hash(token),action,data.role]);result={token};
   }else if(op==='members'&&membership.role==='owner'){result={members:(await client.query('SELECT m.user_id,m.role,u.email FROM family_members m JOIN app_users u ON u.id=m.user_id WHERE board_id=$1',[action])).rows};
   }else if(op==='revoke'&&membership.role==='owner'){
    if(data.userId===board.owner_id||!uuid(data.userId))throw failure(400,'invalid_member');await client.query('DELETE FROM family_members WHERE board_id=$1 AND user_id=$2',[action,data.userId]);await client.query('DELETE FROM family_invites WHERE board_id=$1',[action]);result={ok:true};
   }else if(op==='complete'&&['owner','caregiver'].includes(membership.role)){
    if(!uuid(data.requestId))throw failure(400,'invalid_request');
    const fingerprint=hash(JSON.stringify(data)),old=(await client.query('SELECT * FROM family_events WHERE board_id=$1 AND request_id=$2',[action,data.requestId])).rows[0];
    if(old){if(old.payload_hash!==fingerprint)throw failure(409,'idempotency_conflict');result={revision:old.revision};}
    else{
     if(data.revision!==board.revision)throw failure(409,'write_conflict');const snapshot=board.snapshot,task=snapshot.tasks.find(t=>t.id===data.taskId);
     if(!['taken','partial','missed'].includes(data.status)||typeof data.time!=='string'||!task||typeof data.day!=='string'||data.day>localDay()||typeof data.notes!=='string'||data.notes.length>4000)throw failure(400,'invalid_occurrence');
     try{if(!complete(snapshot,task,data.day,new Date().toISOString(),{time:data.time,status:data.status,actor:user.email,notes:data.notes}))throw failure(409,'duplicate');validate(snapshot);}catch(e){if(e.status)throw e;throw failure(400,'invalid_occurrence');}
     const revision=board.revision+1;await client.query('UPDATE family_boards SET snapshot=$2,revision=$3 WHERE id=$1',[action,JSON.stringify(snapshot),revision]);await client.query('INSERT INTO family_events(board_id,request_id,payload_hash,revision) VALUES($1,$2,$3,$4)',[action,data.requestId,fingerprint,revision]);result={revision};
    }
   }else throw failure(403,'forbidden');
  }
  await client.query('COMMIT');return result;
 }catch(e){await client.query('ROLLBACK');throw e;}finally{client.release();}
}
