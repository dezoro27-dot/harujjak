// VAPID 키 한 쌍 만들기. 개인키는 .dev.vars(로컬)와 Cloudflare 비밀값에만 둔다.
import { writeFileSync, existsSync } from 'node:fs';
if (existsSync('.dev.vars')) { console.log('.dev.vars 이미 있음 — 기존 키 유지'); process.exit(0); }
const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
const jwk = await crypto.subtle.exportKey('jwk', kp.privateKey);
const raw = new Uint8Array(await crypto.subtle.exportKey('raw', kp.publicKey));
const pub = Buffer.from(raw).toString('base64url');
writeFileSync('.dev.vars', `VAPID_PRIVATE_JWK=${JSON.stringify({ kty: jwk.kty, crv: jwk.crv, x: jwk.x, y: jwk.y, d: jwk.d })}\n`);
writeFileSync('vapid-public.txt', pub + '\n');
console.log('public key:', pub);
