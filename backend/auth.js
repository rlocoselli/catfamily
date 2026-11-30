import {googleClientId,googleHash,googleSecret,googleChallengeCookie,readGoogleCookie,checkGoogleClaims,verifyGoogleCredential} from './google-auth.js';
import {randomBytes,randomUUID,createHash,timingSafeEqual} from 'node:crypto';
import {hashPassword,verifyPassword,validPassword,normalizeEmail,validEmail} from './passwords.js';
const digest=v=>createHash('sha256').update(v).digest('hex');
const secret=()=>randomBytes(32).toString('hex');
const fail=(code,status=400)=>Object.assign(Error(code),{status});
export const sessionCookie=(value,clear=false)=>`catfamily_session=${value}; Path=/api/; HttpOnly; SameSite=Strict; Max-Age=${clear?0:604800}${process.env.SESSION_COOKIE_SECURE==='false'?'':'; Secure'}`;
export async function sessionUser(pool,req){
 const token=/(?:^|;\s*)catfamily_session=([a-f0-9]{64})(?:;|$)/.exec(req.headers.cookie||'')?.[1];if(!token)return null;
 const result=await pool.query('SELECT u.id,u.email,u.backup_key,u.password_hash,u.google_sub,s.token_hash FROM app_sessions s JOIN app_users u ON u.id=s.user_id WHERE s.token_hash=$1 AND s.expires_at>now()',[digest(token)]);return result.rows[0]||null;
}
async function newSession(client,user){const token=secret();await client.query('DELETE FROM app_sessions WHERE expires_at<=now()');await client.query("INSERT INTO app_sessions(token_hash,user_id,expires_at) VALUES($1,$2,now()+interval '7 days')",[digest(token),user.id]);return sessionCookie(token);}
const publicUser=u=>({id:u.id,email:u.email,passwordEnabled:!u.password_hash?.startsWith('external:'),googleLinked:Boolean(u.google_sub)});
const attempts=new Map();let active=0;
function throttle(key){const now=Date.now(),entry=attempts.get(key);if(attempts.size>10000)for(const[k,v]of attempts)if(now-v.at>900000)attempts.delete(k);if(entry&&now-entry.at<900000){if(++entry.count>40)throw fail('rate_limit',429);}else attempts.set(key,{at:now,count:1});}
export async function handleAuth(pool,req,path,readBody,{verifyGoogle=verifyGoogleCredential}={}){
 if(path==='/api/v1/auth/session'&&req.method==='GET'){const user=await sessionUser(pool,req);if(!user)throw fail('unauthorized',401);return {body:{user:publicUser(user)}};}
 if(req.method!=='POST')throw fail('method',405);
 if(req.headers['x-catfamily-request']!=='1')throw fail('csrf',403);
 if(!req.headers['content-type']?.startsWith('application/json'))throw fail('content_type',415);
 throttle(req.socket.remoteAddress);
 if(active>=2)throw fail('rate_limit',429);active++;
 let client;try{client=await pool.connect();}catch(e){active--;throw e;}
 try{
  const data=await readBody(req,16384);if(!data||typeof data!=='object')throw fail('invalid_credentials');
  await client.query('BEGIN');
  if(path==='/api/v1/auth/google-start'){
   const clientId=googleClientId();if(!clientId)throw fail('google_not_configured',503);
   const linking=data.mode==='link';if(!['login','link'].includes(data.mode))throw fail('invalid_google');
   const current=await sessionUser(client,req);if(linking&&(!current||data.accountId!==current.id))throw fail('account_changed',403);
   if(!linking&&current)throw fail('account_changed',403);
   await client.query('DELETE FROM google_challenges WHERE expires_at<=now()');const previous=readGoogleCookie(req);if(previous)await client.query('DELETE FROM google_challenges WHERE cookie_hash=$1',[googleHash(previous)]);
   const cookie=googleSecret(),nonce=googleSecret();await client.query("INSERT INTO google_challenges(cookie_hash,nonce_hash,account_id,session_hash,expires_at) VALUES($1,$2,$3,$4,now()+interval '5 minutes')",[googleHash(cookie),googleHash(nonce),linking?current.id:null,linking?current.token_hash:null]);await client.query('COMMIT');return {body:{clientId,nonce},cookie:googleChallengeCookie(cookie)};
  }
  if(path==='/api/v1/auth/google'){
   const clientId=googleClientId(),cookie=readGoogleCookie(req);if(!clientId)throw fail('google_not_configured',503);if(!cookie)throw fail('invalid_google',401);
   const challenge=(await client.query('SELECT * FROM google_challenges WHERE cookie_hash=$1 FOR UPDATE',[googleHash(cookie)])).rows[0];if(!challenge||new Date(challenge.expires_at)<=new Date())throw fail('invalid_google',401);
   let identity;try{identity=checkGoogleClaims(await verifyGoogle(data.credential),{audience:clientId,nonceHash:challenge.nonce_hash});}catch{throw fail('invalid_google',401);}
   let user=(await client.query('SELECT * FROM app_users WHERE google_sub=$1 FOR UPDATE',[identity.sub])).rows[0],recoveryCode;
   const current=await sessionUser(client,req);
   if(challenge.account_id){
    if(!current||current.id!==challenge.account_id||current.token_hash!==challenge.session_hash||data.accountId!==current.id)throw fail('account_changed',403);
    if(user&&user.id!==current.id)throw fail('google_link_conflict',409);const account=(await client.query('SELECT * FROM app_users WHERE id=$1 FOR UPDATE',[current.id])).rows[0];if(!await verifyPassword(data.currentPassword,account.password_hash))throw fail('invalid_credentials',401);
    if((user&&user.id!==current.id)||(account.google_sub&&account.google_sub!==identity.sub))throw fail('google_link_conflict',409);
    await client.query('UPDATE app_users SET google_sub=$2 WHERE id=$1',[current.id,identity.sub]);user={...account,google_sub:identity.sub};
   }else{
    if(current)throw fail('account_changed',403);
    if(!user){
     if((await client.query('SELECT id FROM app_users WHERE email=$1 FOR UPDATE',[identity.email])).rowCount)throw fail('google_link_required',409);
     const id=randomUUID(),key=digest(secret());recoveryCode=secret();await client.query('INSERT INTO backup_vaults(capability_hash) VALUES($1)',[key]);
     const inserted=await client.query("INSERT INTO app_users(id,email,password_hash,recovery_hash,backup_key,google_sub) VALUES($1,$2,'external:google',$3,$4,$5) ON CONFLICT DO NOTHING RETURNING *",[id,identity.email,digest(recoveryCode),key,identity.sub]);if(!inserted.rowCount)throw fail('google_link_conflict',409);user=inserted.rows[0];
    }
   }
   await client.query('DELETE FROM google_challenges WHERE cookie_hash=$1',[googleHash(cookie)]);const session=await newSession(client,user);await client.query('COMMIT');return {body:{user:publicUser(user),...(recoveryCode?{recoveryCode}:{})},cookie:[session,googleChallengeCookie('',true)]};
  }
  if(path==='/api/v1/auth/logout'){
   const user=await sessionUser(client,req);if(user&&data.accountId!==user.id)throw fail('account_changed',403);if(user)await client.query('DELETE FROM app_sessions WHERE token_hash=$1',[user.token_hash]);await client.query('COMMIT');return {body:{ok:true},cookie:sessionCookie('',true)};
  }
  if(path==='/api/v1/auth/password'){
   const user=await sessionUser(client,req);if(!user)throw fail('unauthorized',401);if(data.accountId!==user.id)throw fail('account_changed',403);
   const row=(await client.query('SELECT * FROM app_users WHERE id=$1 FOR UPDATE',[user.id])).rows[0];
   if(!await verifyPassword(data.currentPassword,row.password_hash))throw fail('invalid_credentials',401);
   if(!validPassword(data.password))throw fail('password_policy');
   await client.query('UPDATE app_users SET password_hash=$2 WHERE id=$1',[user.id,await hashPassword(data.password)]);await client.query('DELETE FROM app_sessions WHERE user_id=$1',[user.id]);const cookie=await newSession(client,user);await client.query('COMMIT');return {body:{user:publicUser(user)},cookie};
  }
  if(path==='/api/v1/auth/claim-backup'){
   const user=await sessionUser(client,req);if(!user)throw fail('unauthorized',401);if(data.accountId!==user.id)throw fail('account_changed',403);
   if(!/^[a-f0-9]{64}$/.test(data.key||''))throw fail('invalid_key');
   // Lock account first; claim only into an empty account, preserving every legacy snapshot.
   const account=(await client.query('SELECT * FROM app_users WHERE id=$1 FOR UPDATE',[user.id])).rows[0];
   const current=(await client.query('SELECT revision FROM backup_vaults WHERE capability_hash=$1 FOR UPDATE',[account.backup_key])).rows[0];
   if(current.revision!==0)throw fail('claim_conflict',409);
   const legacy=digest(data.key),vault=await client.query('SELECT revision FROM backup_vaults WHERE capability_hash=$1 FOR UPDATE',[legacy]);
   if(!vault.rowCount||!vault.rows[0].revision)throw fail('invalid_key');
   if((await client.query('SELECT 1 FROM app_users WHERE backup_key=$1',[legacy])).rowCount)throw fail('claim_conflict',409);
   await client.query('UPDATE app_users SET backup_key=$2 WHERE id=$1',[user.id,legacy]);await client.query('COMMIT');return {body:{ok:true}};
  }
  const email=normalizeEmail(data.email);if(!validEmail(email))throw fail('invalid_credentials');
  if(!['/api/v1/auth/register','/api/v1/auth/login','/api/v1/auth/recover'].includes(path))throw fail('not_found',404);
  const row=(await client.query('SELECT * FROM app_users WHERE email=$1 FOR UPDATE',[email])).rows[0];
  if(path.endsWith('/register')){
   if(!validPassword(data.password))throw fail('password_policy');if(row)throw fail('account_unavailable',409);
   const id=randomUUID(),key=digest(secret()),recoveryCode=secret(),password=await hashPassword(data.password);
   await client.query('INSERT INTO backup_vaults(capability_hash) VALUES($1)',[key]);const inserted=await client.query('INSERT INTO app_users(id,email,password_hash,recovery_hash,backup_key) VALUES($1,$2,$3,$4,$5) ON CONFLICT(email) DO NOTHING RETURNING id',[id,email,password,digest(recoveryCode),key]);if(!inserted.rowCount)throw fail('account_unavailable',409);
   const user={id,email},cookie=await newSession(client,user);await client.query('COMMIT');return {body:{user,recoveryCode},cookie};
  }
  if(path.endsWith('/recover')){
   if(!row||!(/^[a-f0-9]{64}$/.test(data.recoveryCode||''))||!timingSafeEqual(Buffer.from(digest(data.recoveryCode),'hex'),Buffer.from(row.recovery_hash,'hex')))throw fail('invalid_credentials',401);
   if(!validPassword(data.password))throw fail('password_policy');const recoveryCode=secret(),encoded=await hashPassword(data.password);
   await client.query('UPDATE app_users SET password_hash=$2,recovery_hash=$3 WHERE id=$1',[row.id,encoded,digest(recoveryCode)]);await client.query('DELETE FROM app_sessions WHERE user_id=$1',[row.id]);row.password_hash=encoded;const cookie=await newSession(client,row);await client.query('COMMIT');return {body:{user:publicUser(row),recoveryCode},cookie};
  }
  // A dummy derivation also runs for unknown emails to reduce timing disclosure.
  const encoded=row?.password_hash||'scrypt-v2:00000000000000000000000000000000:'+('00'.repeat(64));
  if(!await verifyPassword(data.password,encoded)||!row)throw fail('invalid_credentials',401);
  if(row.password_hash.startsWith('scrypt:'))await client.query('UPDATE app_users SET password_hash=$2 WHERE id=$1',[row.id,await hashPassword(data.password)]);const cookie=await newSession(client,row);await client.query('COMMIT');return {body:{user:publicUser(row)},cookie};
 }catch(e){await client.query('ROLLBACK');if(e.code==='23505')throw fail('account_unavailable',409);throw e;}finally{client.release();active--;}
}
