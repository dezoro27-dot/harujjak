// 하루짝 푸시 서버: 앱을 닫아도 모모가 알려준다.
// - 한 번짜리 예약(복귀 시각, 미뤄둔 비타민, 고정 일정 5분 전): 앱이 바뀔 때마다 통째로 다시 보낸다(/sync)
// - 매일 비타민 시각: 챙긴 날(skipDate)은 건너뛴다
// 기기마다 Durable Object 하나. 로그인 없음 — 기기 ID로만 구분.
import { DurableObject } from 'cloudflare:workers';
import { Vault, VAULT_MAX_CHARS } from './vault';
export { Vault };
import { CheerBox, CHEER_EMOJIS, boxOf } from './cheer';
export { CheerBox };
import { CHAT_MODEL, CHAT_PER_DAY, CHAT_PER_DEVICE, CHAT_PER_IP, chatMessages, replyText, systemPrompt, type ChatRecord } from './chat';
import { sendPush, type PushSubscriptionJSON, type VapidKeys } from './webpush';
import { localDate, nextDaily, nextWake, nextWeekly, validTime, type Daily, type Shot, type Vitamin, type Weekly } from './schedule';

export interface Env {
  DEVICE: DurableObjectNamespace<Device>;
  VAULT: DurableObjectNamespace<Vault>;
  CHEER: DurableObjectNamespace<CheerBox>;
  AI: { run(model: string, input: unknown, opts?: unknown): Promise<unknown> };
  VAPID_PUBLIC_KEY: string;
  VAPID_PRIVATE_JWK: string;
  VAPID_SUBJECT: string;
  ALLOWED_ORIGINS: string;
  ALLOW_ANY_ENDPOINT?: string; // 로컬 시험용
}

const MAX_AHEAD_MS = 61 * 86_400_000; // 미리 잡은 일정 알림(앱은 60일 앞까지 보낸다)
const MAX_SHOTS = 30;
const PUSH_HOSTS = ['web.push.apple.com', 'fcm.googleapis.com', 'updates.push.services.mozilla.com', 'notify.windows.com'];
const VITAMIN_TITLE = '하루짝 · 모모';
const VITAMIN_BODY = '오늘 비타민, 챙겨 먹었어? 눌러서 체크해줘.';
const WEEKLY_BODY = '이번 주 어땠어? 모모랑 한 주 같이 돌아보자.';
type VitaminIn = { time: string; offset: number; skipDate: string; body?: string };
type WeeklyIn = VitaminIn & { dow: number };
type DailyIn = Omit<Daily, 'next'>;

export class Device extends DurableObject<Env> {
  private async load() {
    const [sub, shots, vitamin, weekly, dailies] = await Promise.all([
      this.ctx.storage.get<PushSubscriptionJSON>('sub'),
      this.ctx.storage.get<Shot[]>('shots'),
      this.ctx.storage.get<Vitamin | null>('vitamin'),
      this.ctx.storage.get<Weekly | null>('weekly'),
      this.ctx.storage.get<Daily[]>('dailies'),
    ]);
    return { sub, shots: shots ?? [], vitamin: vitamin ?? null, weekly: weekly ?? null, dailies: dailies ?? [] };
  }

  private async save(shots: Shot[], vitamin: Vitamin | null, weekly: Weekly | null, dailies: Daily[], sub?: PushSubscriptionJSON) {
    if (sub) await this.ctx.storage.put('sub', sub);
    await this.ctx.storage.put('shots', shots);
    await this.ctx.storage.put('vitamin', vitamin);
    await this.ctx.storage.put('weekly', weekly);
    await this.ctx.storage.put('dailies', dailies);
    const wake = nextWake(shots, vitamin, weekly, dailies);
    if (Number.isFinite(wake)) await this.ctx.storage.setAlarm(Math.max(wake, Date.now() + 500));
    else await this.ctx.storage.deleteAlarm();
  }

  async sync(sub: PushSubscriptionJSON, shots: Shot[], v: VitaminIn | null, w: WeeklyIn | null = null, ds: DailyIn[] = []) {
    const now = Date.now();
    const vitamin = v ? { ...v, next: nextDaily(v.time, v.offset, now) } : null;
    const weekly = w ? { ...w, next: nextWeekly(w.dow, w.time, w.offset, now) } : null;
    const dailies = ds.map((d) => ({ ...d, next: nextDaily(d.time, d.offset, now) }));
    await this.save(shots, vitamin, weekly, dailies, sub);
  }

  async test(sub: PushSubscriptionJSON) {
    await this.ctx.storage.put('sub', sub);
    return sendPush(sub, { title: '하루짝 · 모모', body: '알림 잘 와! 앱을 닫아도 이렇게 알려줄게.', tag: 'harujjak-test' }, vapidFrom(this.env)).then((r) => r.status);
  }

  // 친구 응원이 오면 바로 알림(알림을 켠 기기만)
  async notify(title: string, body: string, tag: string, url: string) {
    const sub = await this.ctx.storage.get<PushSubscriptionJSON>('sub');
    if (!sub) return 0;
    const res = await sendPush(sub, { title, body, tag, url }, vapidFrom(this.env));
    if (res.status === 404 || res.status === 410) await this.off();
    return res.status;
  }

  // AI 대화 횟수 세기(한국 날짜별, 한국 자정에 새로 셈). 한도를 넘으면 false
  async bump(limit: number) {
    const key = 'chat:' + new Date(Date.now() + 9 * 3_600_000).toISOString().slice(0, 10);
    const n = (await this.ctx.storage.get<number>(key)) ?? 0;
    if (n >= limit) return false;
    await this.ctx.storage.put(key, n + 1);
    const old = (await this.ctx.storage.list({ prefix: 'chat:' })).keys();
    for (const k of old) if (k !== key) await this.ctx.storage.delete(k);
    return true;
  }

  async off() {
    await this.ctx.storage.deleteAlarm();
    await this.ctx.storage.deleteAll();
  }

  async alarm() {
    const st = await this.load();
    if (!st.sub) return;
    const now = Date.now();
    const due: (Shot & { url?: string })[] = st.shots.filter((s) => s.at <= now + 1000);
    const shots = st.shots.filter((s) => s.at > now + 1000);
    let vitamin = st.vitamin;
    if (vitamin && vitamin.next <= now + 1000) {
      if (localDate(vitamin.next, vitamin.offset) !== vitamin.skipDate) due.push({ at: now, title: VITAMIN_TITLE, body: vitamin.body || VITAMIN_BODY, tag: 'vitamin' });
      vitamin = { ...vitamin, next: nextDaily(vitamin.time, vitamin.offset, now + 60_000) };
    }
    let weekly = st.weekly;
    if (weekly && weekly.next <= now + 1000) {
      if (localDate(weekly.next, weekly.offset) !== weekly.skipDate) due.push({ at: now, title: VITAMIN_TITLE, body: weekly.body || WEEKLY_BODY, tag: 'weekly', url: this.env.VAPID_SUBJECT + '?view=week' });
      weekly = { ...weekly, next: nextWeekly(weekly.dow, weekly.time, weekly.offset, now + 60_000) };
    }
    const dailies = st.dailies.map((d) => {
      if (d.next > now + 1000) return d;
      const date = localDate(d.next, d.offset);
      if (date !== d.skipDate) due.push({ at: now, title: VITAMIN_TITLE, body: date === d.bodyDate && d.body ? d.body : d.fallback, tag: d.tag });
      return { ...d, next: nextDaily(d.time, d.offset, now + 60_000) };
    });
    // 보내기 전에 다음 일정부터 저장한다. 보내는 동안 앱이 새 일정을 보내면 그게 그대로 남고,
    // 보내다 오류가 나도 다음 알림 예약이 끊기지 않으며, 다시 시도해도 같은 알림이 두 번 가지 않는다.
    await this.save(shots, vitamin, weekly, dailies);
    for (const d of due) {
      try {
        const res = await sendPush(st.sub, { title: d.title, body: d.body, tag: 'harujjak-' + d.tag, url: d.url }, vapidFrom(this.env));
        if (res.status === 404 || res.status === 410) {
          await this.off(); // 구독이 끝남(앱 삭제·알림 끔)
          return;
        }
        if (!res.ok) console.log('push failed', res.status, await res.text().catch(() => ''));
      } catch (e) {
        console.log('push error', String(e));
      }
    }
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
    if (Number(req.headers.get('Content-Length') ?? 0) > 2_200_000) return new Response('too large', { status: 413, headers });
    let data: Record<string, unknown>;
    try {
      data = await req.json();
    } catch {
      return new Response('bad json', { status: 400, headers });
    }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return new Response('bad json', { status: 400, headers });
    const bad = (m: string) => new Response(m, { status: 400, headers });

    // ── 기록 자동 보관함 ──
    if (url.pathname.startsWith('/vault/')) {
      const id = String(data.id ?? '');
      if (!/^[0-9a-f]{64}$/.test(id)) return bad('bad id');
      const vault = env.VAULT.get(env.VAULT.idFromName(id));
      if (url.pathname === '/vault/put') {
        const blob = data.blob, savedAt = Number(data.savedAt);
        if (typeof blob !== 'string' || !blob || blob.length > VAULT_MAX_CHARS || !/^[A-Za-z0-9+/=]+$/.test(blob)) return bad('bad blob');
        if (!Number.isFinite(savedAt)) return bad('bad time');
        const r = await vault.put(blob, savedAt);
        return r.ok ? Response.json({ ok: true }, { headers }) : new Response('too soon', { status: r.status ?? 400, headers });
      }
      if (url.pathname === '/vault/get') {
        const r = await vault.get();
        return r ? Response.json(r, { headers }) : new Response('not found', { status: 404, headers });
      }
      if (url.pathname === '/vault/delete') {
        await vault.remove();
        return Response.json({ ok: true }, { headers });
      }
      return new Response('not found', { status: 404, headers });
    }

    // ── 친구 응원함 ──
    if (url.pathname.startsWith('/cheer/')) {
      const one = (v: unknown, max: number) => clip(v, max).replace(/[\u0000-\u001f\u007f]/g, ' ').trim();
      let box = String(data.box ?? '');
      const secret = String(data.secret ?? '');
      if (secret) {
        if (!/^[A-Za-z0-9]{24,64}$/.test(secret)) return bad('bad secret');
        box = await boxOf(secret);
      }
      if (!/^[0-9a-f]{64}$/.test(box)) return bad('bad box');
      const cheer = env.CHEER.get(env.CHEER.idFromName(box));
      const dev = /^[a-zA-Z0-9-]{8,64}$/.test(String(data.deviceId ?? '')) ? String(data.deviceId) : '';
      if (url.pathname === '/cheer/info') {
        const r = await cheer.info();
        return r ? Response.json(r, { headers }) : new Response('not found', { status: 404, headers });
      }
      if (url.pathname === '/cheer/send') {
        const from = one(data.from, 20), text = one(data.text, 200), emoji = CHEER_EMOJIS.includes(String(data.emoji)) ? String(data.emoji) : '💪';
        if (!from || !text) return bad('empty');
        const r = await cheer.send(from, text, emoji);
        if (!r.ok) return new Response('no', { status: r.status ?? 400, headers });
        if (r.deviceId) {
          const stub = env.DEVICE.get(env.DEVICE.idFromName(r.deviceId));
          await stub.notify('💌 친구 응원이 왔어', emoji + ' ' + from + ': ' + text.slice(0, 80), 'harujjak-cheer', env.VAPID_SUBJECT + '?view=cheer').catch(() => 0);
        }
        return Response.json({ ok: true }, { headers });
      }
      if (!secret) return bad('need secret');
      if (url.pathname === '/cheer/open') {
        const name = one(data.name, 12);
        if (!name) return bad('need name');
        await cheer.open(name, dev);
        return Response.json({ ok: true, box }, { headers });
      }
      if (url.pathname === '/cheer/list') {
        const r = await cheer.list(dev);
        return r ? Response.json(r, { headers }) : new Response('not found', { status: 404, headers });
      }
      if (url.pathname === '/cheer/delete') {
        await cheer.remove(clip(data.id, 20));
        return Response.json({ ok: true }, { headers });
      }
      if (url.pathname === '/cheer/close') {
        await cheer.close();
        return Response.json({ ok: true }, { headers });
      }
      return new Response('not found', { status: 404, headers });
    }

    const deviceId = clip(data.deviceId, 64);
    if (!/^[a-zA-Z0-9-]{8,64}$/.test(deviceId)) return bad('bad device');
    const stub = env.DEVICE.get(env.DEVICE.idFromName(deviceId));

    if (url.pathname === '/chat') {
      const messages = chatMessages(data.messages);
      if (!messages) return bad('bad messages');
      // 앱 주소에서 온 요청만 받는다(브라우저가 붙이는 Origin 확인)
      if (!headers['Access-Control-Allow-Origin']) return Response.json({ error: 'origin' }, { status: 403, headers });
      // 같은 인터넷 주소에서 기기 ID를 바꿔가며 전체 한도를 다 쓰지 못하게 IP별로도 센다(IP는 해시로만 쓴다)
      const ip = req.headers.get('CF-Connecting-IP') ?? 'unknown';
      const ipHash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('harujjak-chat-ip:' + ip)))].slice(0, 12).map((b) => b.toString(16).padStart(2, '0')).join('');
      if (!(await env.DEVICE.get(env.DEVICE.idFromName('__chat_ip__:' + ipHash)).bump(CHAT_PER_IP))) return Response.json({ error: 'ip-limit' }, { status: 429, headers });
      if (!(await stub.bump(CHAT_PER_DEVICE))) return Response.json({ error: 'device-limit' }, { status: 429, headers });
      if (!(await env.DEVICE.get(env.DEVICE.idFromName('__chat_total__')).bump(CHAT_PER_DAY))) return Response.json({ error: 'daily-limit' }, { status: 429, headers });
      try {
        const input = { messages: [{ role: 'system', content: systemPrompt((data.record ?? {}) as ChatRecord, String(data.persona ?? 'coach')) }, ...messages], max_tokens: 260, temperature: 0.7, reasoning_effort: 'none', chat_template_kwargs: { enable_thinking: false } };
        let reply = '';
        for (let i = 0; i < 2 && !reply; i++) {
          try { reply = replyText(await env.AI.run(CHAT_MODEL, input)); } catch (e) { if (i) throw e; }
        }
        if (!reply) return Response.json({ error: 'empty' }, { status: 502, headers });
        return Response.json({ reply }, { headers });
      } catch (e) {
        console.log('ai failed', String(e));
        return Response.json({ error: 'ai' }, { status: 503, headers });
      }
    }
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
        if (!Number.isFinite(at) || at > now + MAX_AHEAD_MS) return bad('bad time');
        if (at < now - 60_000) continue; // 기기 시계가 늦어 이미 지난 알림 하나는 빼고 나머지는 받는다
        shots.push({ at: Math.max(at, now + 1000), title: clip(s.title, 60) || '하루짝 · 모모', body: clip(s.body, 160), tag: clip(s.tag, 24).replace(/[^a-z0-9-]/gi, '') || 'note' });
      }
      let vitamin: VitaminIn | null = null;
      const v = data.vitamin as Record<string, unknown> | null;
      if (v) {
        const offset = Number(v.offset);
        if (!validTime(v.time) || !Number.isInteger(offset) || Math.abs(offset) > 840) return bad('bad vitamin');
        vitamin = { time: v.time, offset, skipDate: /^\d{4}-\d{2}-\d{2}$/.test(String(v.skipDate)) ? String(v.skipDate) : '', body: clip(v.body, 160) };
      }
      let weekly: WeeklyIn | null = null;
      const w = data.weekly as Record<string, unknown> | null;
      if (w) {
        const offset = Number(w.offset), dow = Number(w.dow);
        if (!validTime(w.time) || !Number.isInteger(offset) || Math.abs(offset) > 840 || !Number.isInteger(dow) || dow < 0 || dow > 6) return bad('bad weekly');
        weekly = { dow, time: w.time, offset, skipDate: /^\d{4}-\d{2}-\d{2}$/.test(String(w.skipDate)) ? String(w.skipDate) : '', body: clip(w.body, 160) };
      }
      const rawD = data.dailies ?? [];
      if (!Array.isArray(rawD) || rawD.length > 4) return bad('bad dailies');
      const dailies: DailyIn[] = [];
      for (const d of rawD as Record<string, unknown>[]) {
        const offset = Number(d?.offset);
        if (!validTime(d?.time) || !Number.isInteger(offset) || Math.abs(offset) > 840) return bad('bad daily');
        const date = (v: unknown) => (/^\d{4}-\d{2}-\d{2}$/.test(String(v)) ? String(v) : '');
        dailies.push({ tag: clip(d.tag, 16).replace(/[^a-z0-9-]/gi, '') || 'daily', time: d.time as string, offset, skipDate: date(d.skipDate), body: clip(d.body, 160), bodyDate: date(d.bodyDate), fallback: clip(d.fallback, 160) || '하루짝에서 모모가 기다리고 있어.' });
      }
      await stub.sync(sub, shots, vitamin, weekly, dailies);
      return Response.json({ ok: true }, { headers });
    }
    return new Response('not found', { status: 404, headers });
  },
} satisfies ExportedHandler<Env>;
