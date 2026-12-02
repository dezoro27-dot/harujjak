// 기록 자동 보관함. 앱이 복구 코드로 암호화한 덩어리만 받아 둔다(서버는 내용을 읽을 수 없음).
// 보관함 ID = SHA-256(복구 코드)라서 코드를 모르면 찾을 수도 없다. 180일 동안 새로 보관하지 않으면 지운다.
import { DurableObject } from 'cloudflare:workers';

export const VAULT_MAX_CHARS = 2_000_000; // base64 글자 수 (~1.5MB)
const CHUNK = 100_000;
const MIN_PUT_MS = 20_000;
const KEEP_MS = 180 * 86_400_000;

export class Vault extends DurableObject {
  async put(blob: string, savedAt: number): Promise<{ ok: boolean; status?: number }> {
    const last = (await this.ctx.storage.get<number>('putAt')) ?? 0;
    if (Date.now() - last < MIN_PUT_MS) return { ok: false, status: 429 };
    const n = Math.ceil(blob.length / CHUNK);
    const old = (await this.ctx.storage.get<number>('n')) ?? 0;
    const entries: Record<string, unknown> = { n, savedAt, putAt: Date.now(), size: blob.length };
    for (let i = 0; i < n; i++) entries['c' + i] = blob.slice(i * CHUNK, (i + 1) * CHUNK);
    await this.ctx.storage.put(entries);
    if (old > n) await this.ctx.storage.delete(Array.from({ length: old - n }, (_, i) => 'c' + (n + i)));
    await this.ctx.storage.setAlarm(Date.now() + KEEP_MS);
    return { ok: true };
  }

  async get(): Promise<{ blob: string; savedAt: number } | null> {
    const n = await this.ctx.storage.get<number>('n');
    if (!n) return null;
    const parts = await this.ctx.storage.get<string>(Array.from({ length: n }, (_, i) => 'c' + i));
    const blob = Array.from({ length: n }, (_, i) => parts.get('c' + i) ?? '').join('');
    return { blob, savedAt: (await this.ctx.storage.get<number>('savedAt')) ?? 0 };
  }

  async remove() {
    await this.ctx.storage.deleteAlarm();
    await this.ctx.storage.deleteAll();
  }

  async alarm() {
    await this.remove();
  }
}
