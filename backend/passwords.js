import {randomBytes,scrypt as derive,timingSafeEqual} from 'node:crypto';
import {promisify} from 'node:util';
const scrypt=promisify(derive),options={N:32768,r:8,p:3,maxmem:64*1024*1024};
export const validPassword=v=>typeof v==='string'&&Array.from(v).length>=12&&Array.from(v).length<=128;
export const normalizeEmail=v=>typeof v==='string'?v.trim().toLowerCase():'';
export const validEmail=v=>v.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
export async function hashPassword(password){const salt=randomBytes(16).toString('hex');return `scrypt-v2:${salt}:${(await scrypt(password,salt,64,options)).toString('hex')}`;}
export async function verifyPassword(password,encoded){
 if(!validPassword(password))return false;
 const [version,salt,key]=encoded.split(':');if(!['scrypt','scrypt-v2'].includes(version))return false;if(!/^[a-f0-9]{32}$/.test(salt)||!/^[a-f0-9]{128}$/.test(key))return false;
 return timingSafeEqual(await scrypt(password,salt,64,{...options,p:version==='scrypt'?1:3}),Buffer.from(key,'hex'));
}
