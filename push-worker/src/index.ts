// 하루짝 푸시 서버: 앱을 닫아도 모모가 알려준다.
// - 한 번짜리 예약(복귀 시각, 미뤄둔 비타민, 고정 일정 5분 전): 앱이 바뀔 때마다 통째로 다시 보낸다(/sync)
// - 매일 비타민 시각: 챙긴 날(skipDate)은 건너뛴다
// 기기마다 Durable Object 하나. 로그인 없음 — 기기 ID로만 구분.
import { DurableObject } from 'cloudflare:workers';
import { sendPush, type PushSubscriptionJSON, type VapidKeys } from './webpush';
import { localDate, nextDaily, nextWake, validTime, type Shot, type Vitamin } from './schedule';

export interface Env {
  DEVICE: DurableObjectNamespace<Device>;
  VAPID_PUBLIC_KEY: string;
  VAPID_PRIVATE_JWK: string;
  VAPID_SUBJECT: string;
  ALLOWED_ORIGINS: string;
  ALLOW_ANY_ENDPOINT?: string; // 로컬 시험용
}

const MAX_AHEAD_MS = 36 * 3600_000;
const MAX_SHOTS = 30;
const PUSH_HOSTS = ['web.push.apple.com', 'fcm.googleapis.com', 'updates.push.services.mozilla.com', 'notify.windows.com'];
const VITAMIN_TITLE = '하루짝 · 모모';
const VITAMIN_BODY = '오늘 비타민, 챙겨 먹었어? 눌러서 체크해줘.';

export class Device extends DurableObject<Env> {
  private async load() {
    const [sub, shots, vitamin] = await Promise.all([
      this.ctx.storage.get<PushSubscriptionJSON>('sub'),
      this.ctx.storage.get<Shot[]>('shots'),
      this.ctx.storage.get<Vitamin | null>('vitamin'),
    ]);
    return { sub, shots: shots ?? [], vitamin: vitamin ?? null };
  }

  private async save(shots: Shot[], vitamin: Vitamin | null, sub?: PushSubscriptionJSON) {
    if (sub) await this.ctx.storage.put('sub', sub);
    await this.ctx.storage.put('shots', shots);
    await this.ctx.storage.put('vitamin', vitamin);
    const wake = nextWake(shots, vitamin);
    if (Number.isFinite(wake)) await this.ctx.storage.setAlarm(Math.max(wake, Date.now() + 500));
    else await this.ctx.storage.deleteAlarm();
  }

  async sync(sub: PushSubscriptionJSON, shots: Shot[], v: { time: string; offset: number; skipDate: string } | null) {
    const vitamin = v ? { ...v, next: nextDaily(v.time, v.offset, Date.now()) } : null;
    await this.save(shots, vitamin, sub);
  }

  async test(sub: PushSubscriptionJSON) {
    await this.ctx.storage.put('sub', sub);
    return sendPush(sub, { title: '하루짝 · 모모', body: '알림 잘 와! 앱을 닫아도 이렇게 알려줄게.', tag: 'harujjak-test' }, vapidFrom(this.env)).then((r) => r.status);
  }

  async off() {
    await this.ctx.storage.deleteAlarm();
    await this.ctx.storage.deleteAll();
  }

  async alarm() {
    const st = await this.load();
    if (!st.sub) return;
    const now = Date.now();
    const due = st.shots.filter((s) => s.at <= now + 1000);
    const shots = st.shots.filter((s) => s.at > now + 1000);
    let vitamin = st.vitamin;
    if (vitamin && vitamin.next <= now + 1000) {
      if (localDate(vitamin.next, vitamin.offset) !== vitamin.skipDate) due.push({ at: now, title: VITAMIN_TITLE, body: VITAMIN_BODY, tag: 'vitamin' });
      vitamin = { ...vitamin, next: nextDaily(vitamin.time, vitamin.offset, now + 60_000) };
    }
    for (const d of due) {
      const res = await sendPush(st.sub, { title: d.title, body: d.body, tag: 'harujjak-' + d.tag }, vapidFrom(this.env));
      if (res.status === 404 || res.status === 410) {
        await this.off(); // 구독이 끝남(앱 삭제·알림 끔)
        return;
      }
      if (!res.ok) console.log('push failed', res.status, await res.text().catch(() => ''));
    }
    await this.save(shots, vitamin);
  }
}

function vapidFrom(env: Env): VapidKeys {
  return { publicKey: env.VAPID_PUBLIC_KEY, privateJwk: JSON.parse(env.VAPID_PRIVATE_JWK), subject: env.VAPID_SUBJECT };
}

function cors(req: Request, env: Env): Record<string, string> {
  const origin = req.headers.get('Origin') ?? '';
  return env.ALLOWED_ORIGINS.split(',').map((s) => s.trim()).includes(origin)
    ? { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', Vary: 'Origin' }
    : {};
}

function validSub(sub: unknown, env: Env): sub is PushSubscriptionJSON {
  const s = sub as PushSubscriptionJSON;
  if (!s || typeof s.endpoint !== 'string' || !s.keys?.p256dh || !s.keys?.auth) return false;
  try {
    const u = new URL(s.endpoint);
    if (env.ALLOW_ANY_ENDPOINT === '1') return true;
    return u.protocol === 'https:' && PUSH_HOSTS.some((h) => u.hostname === h || u.hostname.endsWith(`.${h}`));
  } catch {
    return false;
  }
}

const clip = (v: unknown, max: number) => String(v ?? '').slice(0, max);

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const headers = cors(req, env);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    const url = new URL(req.url);
    if (req.method === 'GET' && url.pathname === '/') return new Response('harujjak push ok', { headers });
    if (req.method !== 'POST') return new Response('not found', { status: 404, headers });
    let data: Record<string, unknown>;
    try {
      data = await req.json();
    } catch {
      return new Response('bad json', { status: 400, headers });
    }
    const bad = (m: string) => new Response(m, { status: 400, headers });
    const deviceId = clip(data.deviceId, 64);
    if (!/^[a-zA-Z0-9-]{8,64}$/.test(deviceId)) return bad('bad device');
    const stub = env.DEVICE.get(env.DEVICE.idFromName(deviceId));

    if (url.pathname === '/off') {
      await stub.off();
      return Response.json({ ok: true }, { headers });
    }
    if (!validSub(data.subscription, env)) return bad('bad subscription');
    const sub = data.subscription;

    if (url.pathname === '/test') return Response.json({ ok: true, status: await stub.test(sub) }, { headers });

    if (url.pathname === '/sync') {
      const now = Date.now();
      const raw = data.shots;
      if (!Array.isArray(raw) || raw.length > MAX_SHOTS) return bad('bad shots');
      const shots: Shot[] = [];
      for (const s of raw as Record<string, unknown>[]) {
        const at = Number(s?.at);
        if (!Number.isFinite(at) || at < now - 60_000 || at > now + MAX_AHEAD_MS) return bad('bad time');
        shots.push({ at: Math.max(at, now + 1000), title: clip(s.title, 60) || '하루짝 · 모모', body: clip(s.body, 160), tag: clip(s.tag, 24).replace(/[^a-z0-9-]/gi, '') || 'note' });
      }
      let vitamin: { time: string; offset: number; skipDate: string } | null = null;
      const v = data.vitamin as Record<string, unknown> | null;
      if (v) {
        const offset = Number(v.offset);
        if (!validTime(v.time) || !Number.isInteger(offset) || Math.abs(offset) > 840) return bad('bad vitamin');
        vitamin = { time: v.time, offset, skipDate: /^\d{4}-\d{2}-\d{2}$/.test(String(v.skipDate)) ? String(v.skipDate) : '' };
      }
      await stub.sync(sub, shots, vitamin);
      return Response.json({ ok: true }, { headers });
    }
    return new Response('not found', { status: 404, headers });
  },
} satisfies ExportedHandler<Env>;
