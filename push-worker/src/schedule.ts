// 예약 계산 (Cloudflare 없이도 시험할 수 있게 따로 둔다)
export interface Shot { at: number; title: string; body: string; tag: string }
export interface Vitamin { time: string; offset: number; skipDate: string; next: number }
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
export const validTime = (t: unknown): t is string => typeof t === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(t);
export function nextWake(shots: Shot[], vitamin: Vitamin | null): number {
  let t = Infinity;
  for (const s of shots) t = Math.min(t, s.at);
  if (vitamin) t = Math.min(t, vitamin.next);
  return t;
}
