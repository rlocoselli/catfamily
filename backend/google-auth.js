import {OAuth2Client} from 'google-auth-library';
import {createHash,randomBytes,timingSafeEqual} from 'node:crypto';
const client=new OAuth2Client();
export const googleClientId=()=>{const value=process.env.GOOGLE_CLIENT_ID||'';return /^[a-zA-Z0-9_-]+\.apps\.googleusercontent\.com$/.test(value)?value:null;};
export const googleHash=v=>createHash('sha256').update(v).digest('hex');
export const googleSecret=()=>randomBytes(32).toString('hex');
export const googleChallengeCookie=(value,clear=false)=>`catfamily_google=${value}; Path=/api/v1/auth/; HttpOnly; SameSite=Strict; Max-Age=${clear?0:300}${process.env.SESSION_COOKIE_SECURE==='false'?'':'; Secure'}`;
export const readGoogleCookie=req=>/(?:^|;\s*)catfamily_google=([a-f0-9]{64})(?:;|$)/.exec(req.headers.cookie||'')?.[1];
export function checkGoogleClaims(payload,{audience,nonceHash,now=Date.now()}){
 if(!payload||!['accounts.google.com','https://accounts.google.com'].includes(payload.iss)||payload.aud!==audience||typeof payload.exp!=='number'||payload.exp*1000<=now||typeof payload.iat!=='number'||payload.iat*1000>now+60000||typeof payload.sub!=='string'||!payload.sub||payload.sub.length>255||payload.email_verified!==true||typeof payload.email!=='string'||payload.email.length>254||!/^\S+@\S+\.\S+$/.test(payload.email)||typeof payload.nonce!=='string')throw Error('invalid_google');
 const actual=googleHash(payload.nonce);if(!/^[a-f0-9]{64}$/.test(nonceHash)||!timingSafeEqual(Buffer.from(actual,'hex'),Buffer.from(nonceHash,'hex')))throw Error('invalid_google');
 return {sub:payload.sub,email:payload.email.trim().toLowerCase()};
}
export async function verifyGoogleCredential(credential){
 if(typeof credential!=='string'||credential.length>12000)throw Error('invalid_google');
 const audience=googleClientId();if(!audience)throw Error('google_not_configured');
 let timer;try{return await Promise.race([client.verifyIdToken({idToken:credential,audience}).then(ticket=>ticket.getPayload()),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('google_unavailable')),8000);})]);}finally{clearTimeout(timer);}
}
