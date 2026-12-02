// 예약 계산 (Cloudflare 없이도 시험할 수 있게 따로 둔다)
export interface Shot { at: number; title: string; body: string; tag: string }
export interface Vitamin { time: string; offset: number; skipDate: string; next: number; body?: string }
/** 매주 dow(0=일요일) HH:MM. skipDate(그 주 일요일)는 이미 돌아본 주라 건너뜀 */
export interface Weekly { dow: number; time: string; offset: number; skipDate: string; next: number; body?: string }
const DAY = 86_400_000;

/** from(ms) 뒤에 오는 가장 가까운 매일 HH:MM (기기 현지 시각, offset=getTimezoneOffset()) */
export function nextDaily(time: string, offset: number, from: number): number {
  const [h, m] = time.split(':').map(Number);
  const localNow = from - offset * 60_000;
  const dayStart = Math.floor(localNow / DAY) * DAY;
  for (let d = 0; d <= 1; d++) {
    const utc = dayStart + d * DAY + (h * 60 + m) * 60_000 + offset * 60_000;
    if (utc > from) return utc;
  }
  return Infinity;
}
/** ms가 기기 현지 시각으로 몇 월 며칠인지 (YYYY-MM-DD) */
export function localDate(ms: number, offset: number): string {
  return new Date(ms - offset * 60_000).toISOString().slice(0, 10);
}
/** from(ms) 뒤에 오는 가장 가까운 매주 dow요일 HH:MM */
export function nextWeekly(dow: number, time: string, offset: number, from: number): number {
  let t = nextDaily(time, offset, from);
  for (let i = 0; i < 8 && Number.isFinite(t); i++) {
    if (new Date(t - offset * 60_000).getUTCDay() === dow) return t;
    t = nextDaily(time, offset, t + 60_000);
  }
  return Infinity;
}
/** 매일 알림(아침·잘 시간 등). body는 bodyDate(현지 날짜)에만 쓰고, 다른 날엔 fallback을 보낸다(앱을 한동안 안 열어도 오게). */
export interface Daily { tag: string; time: string; offset: number; skipDate: string; body: string; bodyDate: string; fallback: string; next: number }
export const validTime = (t: unknown): t is string => typeof t === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(t);
export function nextWake(shots: Shot[], vitamin: Vitamin | null, weekly: Weekly | null = null, dailies: Daily[] = []): number {
  let t = Infinity;
  for (const d of dailies) t = Math.min(t, d.next);
  for (const s of shots) t = Math.min(t, s.at);
  if (vitamin) t = Math.min(t, vitamin.next);
  if (weekly) t = Math.min(t, weekly.next);
  return t;
}
