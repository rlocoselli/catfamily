import test from 'node:test';
import assert from 'node:assert/strict';
import {hashPassword,verifyPassword,validPassword,normalizeEmail,validEmail} from '../backend/passwords.js';
import {sessionCookie} from '../backend/auth.js';
test('passwords use salted scrypt and reject wrong or oversized credentials',async()=>{
 const password='Synthetic safe password 123';const a=await hashPassword(password),b=await hashPassword(password);assert.notEqual(a,b);assert(!a.includes(password));assert(await verifyPassword(password,a));assert(!await verifyPassword('Other safe password 123',a));assert(!validPassword('short'));assert(!validPassword('a'.repeat(129)));assert.equal(normalizeEmail('  TEST@Example.com '),'test@example.com');assert(validEmail('test@example.com'));assert(!validEmail('no-email'));
});
test('session cookie is HttpOnly, Strict and Secure by default',()=>{
 const before=process.env.SESSION_COOKIE_SECURE;delete process.env.SESSION_COOKIE_SECURE;assert.match(sessionCookie('x'),/HttpOnly; SameSite=Strict/);assert.match(sessionCookie('x'),/; Secure/);assert.match(sessionCookie('',true),/Max-Age=0/);if(before===undefined)delete process.env.SESSION_COOKIE_SECURE;else process.env.SESSION_COOKIE_SECURE=before;
});
