// 친구 응원함. 공부하는 사람이 응원 링크를 만들면, 친구는 그 링크로 응원 한 줄을 남긴다.
// 응원함 ID(box) = SHA-256('harujjak-cheer:' + 비밀값). 링크에는 box만 들어가서 친구는 쓰기만 할 수 있고,
// 읽기·지우기는 비밀값을 가진 본인 기기만 할 수 있다. 1년 동안 본인이 열어보지 않으면 통째로 지운다.
import { DurableObject } from 'cloudflare:workers';

export interface CheerMsg { id: string; from: string; text: string; emoji: string; at: number }
export const CHEER_EMOJIS = ['💪', '🍀', '☕', '❤️', '🌸', '⭐', '🐶', '🍚'];
const MAX_MSGS = 100;
const MIN_GAP_MS = 10_000;
const MAX_PER_DAY = 40;
const KEEP_MS = 365 * 86_400_000;

export async function boxOf(secret: string): Promise<string> {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('harujjak-cheer:' + secret));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export class CheerBox extends DurableObject {
  async open(name: string, deviceId: string) {
    await this.ctx.storage.put({ name, deviceId, opened: true });
    if (!(await this.ctx.storage.get('msgs'))) await this.ctx.storage.put('msgs', []);
    await this.ctx.storage.setAlarm(Date.now() + KEEP_MS);
  }

  async info(): Promise<{ name: string } | null> {
    if (!(await this.ctx.storage.get('opened'))) return null;
    return { name: (await this.ctx.storage.get<string>('name')) ?? '' };
  }

  async send(from: string, text: string, emoji: string): Promise<{ ok: boolean; status?: number; deviceId?: string; name?: string }> {
    if (!(await this.ctx.storage.get('opened'))) return { ok: false, status: 404 };
    const now = Date.now();
    const log = ((await this.ctx.storage.get<number[]>('sendLog')) ?? []).filter((t) => t > now - 86_400_000);
    if (log.length && now - log[log.length - 1] < MIN_GAP_MS) return { ok: false, status: 429 };
    if (log.length >= MAX_PER_DAY) return { ok: false, status: 429 };
    const msgs = (await this.ctx.storage.get<CheerMsg[]>('msgs')) ?? [];
    msgs.push({ id: now.toString(36) + Math.random().toString(36).slice(2, 6), from, text, emoji, at: now });
    await this.ctx.storage.put({ msgs: msgs.slice(-MAX_MSGS), sendLog: [...log, now] });
    return { ok: true, deviceId: (await this.ctx.storage.get<string>('deviceId')) ?? '', name: (await this.ctx.storage.get<string>('name')) ?? '' };
  }

  async list(deviceId: string): Promise<{ name: string; msgs: CheerMsg[] } | null> {
    if (!(await this.ctx.storage.get('opened'))) return null;
    if (deviceId) await this.ctx.storage.put('deviceId', deviceId);
    await this.ctx.storage.setAlarm(Date.now() + KEEP_MS);
    return { name: (await this.ctx.storage.get<string>('name')) ?? '', msgs: (await this.ctx.storage.get<CheerMsg[]>('msgs')) ?? [] };
  }

  async remove(id: string) {
    if (!(await this.ctx.storage.get('opened'))) return; // 닫힌 응원함에 빈 데이터를 새로 만들지 않는다
    const msgs = (await this.ctx.storage.get<CheerMsg[]>('msgs')) ?? [];
    await this.ctx.storage.put('msgs', msgs.filter((m) => m.id !== id));
  }

  async close() {
    await this.ctx.storage.deleteAlarm();
    await this.ctx.storage.deleteAll();
  }

  async alarm() {
    await this.close();
  }
}
