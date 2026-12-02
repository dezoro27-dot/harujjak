// 직접 만든 암호화·서명이 표준대로인지, 다른 구현(http_ece: web-push 라이브러리가 쓰는 것)으로 풀어서 확인
import { describe, expect, it } from 'vitest';
import { createECDH, randomBytes } from 'node:crypto';
// @ts-expect-error 타입 없음
import ece from 'http_ece';
import { b64uDecode, b64uEncode, encryptPayload, vapidAuthorization } from './webpush';

describe('웹 푸시 암호화(RFC 8291)', () => {
  it('http_ece로 풀면 원래 내용이 나온다', async () => {
    const ua = createECDH('prime256v1');
    ua.generateKeys();
    const auth = randomBytes(16);
    const sub = {
      endpoint: 'https://web.push.apple.com/abc',
      keys: { p256dh: b64uEncode(ua.getPublicKey()), auth: b64uEncode(auth) },
    };
    const msg = JSON.stringify({ title: '틈시간', body: '⏰ 리본 주문 · 예상 시간이 끝났어요' });
    const body = await encryptPayload(msg, sub);
    const plain = ece.decrypt(Buffer.from(body), { version: 'aes128gcm', privateKey: ua, authSecret: auth });
    expect(plain.toString('utf8')).toBe(msg);
  });
});

describe('VAPID 서명(RFC 8292)', () => {
  it('공개키로 검증되고 aud·sub가 맞다', async () => {
    const kp = (await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify'])) as CryptoKeyPair;
    const privateJwk = await crypto.subtle.exportKey('jwk', kp.privateKey);
    const publicKey = b64uEncode(new Uint8Array(await crypto.subtle.exportKey('raw', kp.publicKey)));
    const header = await vapidAuthorization('https://web.push.apple.com/abc', {
      publicKey,
      privateJwk,
      subject: 'https://dezoro27-dot.github.io/teumsigan/',
    });
    const m = header.match(/^vapid t=([^.]+)\.([^.]+)\.([^,]+), k=(.+)$/)!;
    expect(m).not.toBeNull();
    const [, h, c, s, k] = m;
    expect(k).toBe(publicKey);
    const claims = JSON.parse(new TextDecoder().decode(b64uDecode(c)));
    expect(claims.aud).toBe('https://web.push.apple.com');
    expect(claims.sub).toBe('https://dezoro27-dot.github.io/teumsigan/');
    expect(claims.exp).toBeGreaterThan(Date.now() / 1000);
    const pub = await crypto.subtle.importKey('raw', b64uDecode(k), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
    const ok = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, pub, b64uDecode(s), new TextEncoder().encode(`${h}.${c}`));
    expect(ok).toBe(true);
  });
});
