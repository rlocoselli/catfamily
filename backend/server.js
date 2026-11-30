import {handleFamily} from './family.js';
import {handleAuth,sessionUser} from './auth.js';
import http from 'node:http';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import pg from 'pg';
import {validate} from '../packages/domain/core.js';
const pool=new pg.Pool({host:process.env.PGHOST||'db',database:process.env.PGDATABASE||'catfamily',user:process.env.PGUSER||'catfamily_app',password:process.env.PGPASSWORD,max:5,connectionTimeoutMillis:5000,statement_timeout:10000});
pool.on('error',()=>{}); // Idle connections may close during database restart; new requests reconnect.
const hash=v=>createHash('sha256').update(v).digest('hex');
const reply=(res,status,body,cookie)=>{if(cookie)res.setHeader('Set-Cookie',cookie);res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(body));};
const failure=(status,code)=>Object.assign(Error(code),{status});
async function body(req,max=20*1024*1024){
 let size=0;const chunks=[];
 for await(const chunk of req){size+=chunk.length;if(size>max)throw failure(413,'too_large');chunks.push(chunk);}
 try{return JSON.parse(Buffer.concat(chunks).toString());}catch{throw failure(400,'invalid_json');}
}
const limits=new Map();
function rateLimit(key){const now=Date.now();if(limits.size>10000)for(const[k,v]of limits)if(now-v.at>60000)limits.delete(k);const v=limits.get(key);if(v&&now-v.at<60000){if(++v.count>120)throw failure(429,'rate_limit');}else limits.set(key,{at:now,count:1});}
async function handler(req,res){
 try{
  if(req.url==='/api/health'&&req.method==='GET'){await pool.query('SELECT 1');reply(res,200,{ok:true});return;}
  // Capability authorization, same-origin web access; no cookies and no permissive CORS.
  if(req.headers['sec-fetch-site']==='cross-site')throw failure(403,'origin');
  if(req.headers.origin){let origin;try{origin=new URL(req.headers.origin);}catch{throw failure(403,'origin');}if(!['http:','https:'].includes(origin.protocol)||origin.host!==req.headers.host)throw failure(403,'origin');}
  if(req.url.startsWith('/api/v1/auth/')){const result=await handleAuth(pool,req,req.url,body);reply(res,200,result.body,result.cookie);return;}
  if(req.url.startsWith('/api/v1/family')){rateLimit('family:'+req.socket.remoteAddress);reply(res,200,await handleFamily(pool,req,body));return;}
  if(req.url!=='/api/v1/backup'){reply(res,404,{error:'not_found'});return;}
  const token=/^Bearer ([a-f0-9]{64})$/.exec(req.headers.authorization||'')?.[1];
  let key;
  if(token){key=hash(token);if((await pool.query('SELECT 1 FROM app_users WHERE backup_key=$1',[key])).rowCount)throw failure(401,'unauthorized');}
  else {const user=await sessionUser(pool,req);if(!user)throw failure(401,'unauthorized');if(req.headers['x-catfamily-account']!==user.id)throw failure(403,'account_changed');key=user.backup_key;if(req.method!=='GET'&&req.headers['x-catfamily-request']!=='1')throw failure(403,'csrf');}
  rateLimit('ip:'+req.socket.remoteAddress);rateLimit(key);
  if(req.method==='GET'){
   const result=await pool.query('SELECT revision,snapshot FROM backup_snapshots WHERE capability_hash=$1 ORDER BY revision DESC LIMIT 1',[key]);
   if(!result.rowCount)throw failure(404,'not_found');reply(res,200,result.rows[0]);return;
  }
  if(req.method!=='PUT')throw failure(405,'method');
  if(!req.headers['content-type']?.startsWith('application/json'))throw failure(415,'content_type');
  const expected=Number(req.headers['if-match']);
  if(req.headers['if-match']===undefined||!Number.isSafeInteger(expected)||expected<0)throw failure(428,'revision_required');
  const data=await body(req);
  try{validate(data.snapshot);}catch{throw failure(400,'invalid_snapshot');}
  if(!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(data.requestId||''))throw failure(400,'invalid_request_id');
  const fingerprint=hash(JSON.stringify(data.snapshot));
  const client=await pool.connect();
  try{
   await client.query('BEGIN');
   await client.query('INSERT INTO backup_vaults(capability_hash) VALUES($1) ON CONFLICT DO NOTHING',[key]);
   const vault=await client.query('SELECT revision FROM backup_vaults WHERE capability_hash=$1 FOR UPDATE',[key]);
   const old=await client.query('SELECT revision,payload_hash FROM backup_snapshots WHERE capability_hash=$1 AND request_id=$2',[key,data.requestId]);
   if(old.rowCount){if(old.rows[0].payload_hash!==fingerprint)throw failure(409,'idempotency_conflict');await client.query('COMMIT');reply(res,200,{revision:old.rows[0].revision});return;}
   if(vault.rows[0].revision!==expected)throw failure(409,'write_conflict');
   const revision=expected+1;
   await client.query('INSERT INTO backup_snapshots(capability_hash,revision,request_id,payload_hash,snapshot) VALUES($1,$2,$3,$4,$5)',[key,revision,data.requestId,fingerprint,JSON.stringify(data.snapshot)]);
   await client.query('UPDATE backup_vaults SET revision=$2 WHERE capability_hash=$1',[key,revision]);
   await client.query('COMMIT');reply(res,200,{revision});
  }catch(e){await client.query('ROLLBACK');throw e;}finally{client.release();}
 }catch(e){reply(res,e.status||503,{error:e.status?e.message:'unavailable'});}
}
// Serialize startup migrations across API replicas; no destructive DDL.
const migration=await pool.connect();
try{await migration.query('BEGIN');await migration.query('SELECT pg_advisory_xact_lock(278391)');await migration.query(await readFile(new URL('./migrations.sql',import.meta.url),'utf8'));await migration.query('COMMIT');}finally{migration.release();}
const server=http.createServer(handler);server.requestTimeout=30000;server.headersTimeout=15000;
server.listen(Number(process.env.PORT||3000),'0.0.0.0',()=>console.log('CatFamily API ready'));
for(const signal of ['SIGTERM','SIGINT'])process.on(signal,()=>server.close(()=>pool.end().then(()=>process.exit(0))));
