// AI 대화: 모모 말투로 짧게 답한다. Cloudflare Workers AI 무료 한도(하루 1만 뉴런) 안에서만 쓰도록
// 기기당 하루 60번, 전체 하루 500번으로 막는다. 대화 내용은 저장하지 않는다.
export const CHAT_MODEL = '@cf/google/gemma-4-26b-a4b-it';
export const CHAT_PER_DEVICE = 60;
export const CHAT_PER_DAY = 500;

export interface ChatRecord {
  studied?: number; goal?: number; note?: string; mood?: string; exam?: string; wrongDue?: number; running?: string; name?: string; time?: string;
}

const clean = (v: unknown, max: number) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);

export function systemPrompt(r: ChatRecord): string {
  const facts: string[] = [];
  if (r.time) facts.push('지금 시각: ' + clean(r.time, 20));
  if (r.name) facts.push('친구 이름: ' + clean(r.name, 12));
  if (Number.isFinite(r.studied)) facts.push('오늘 공부한 시간: ' + Math.round(r.studied!) + '분');
  if (Number.isFinite(r.goal)) facts.push('오늘 목표 공부시간: ' + Math.round(r.goal!) + '분');
  if (r.running) facts.push('지금 하는 중: ' + clean(r.running, 20));
  if (r.note) facts.push('이어볼 곳(책갈피, 적힌 그대로 말할 것): ' + clean(r.note, 60));
  if (Number.isFinite(r.wrongDue)) facts.push('오늘 다시 볼 오답: ' + Math.round(r.wrongDue!) + '개');
  if (r.mood) facts.push('오늘 고른 기분: ' + clean(r.mood, 10));
  if (r.exam) facts.push('시험: ' + clean(r.exam, 40));
  return [
    '너는 "모모"야. 동그란 안경을 쓴 하얀 비숑이고, 의사 국가고시를 준비하며 혼자 공부하는 친구 옆자리의 공부 메이트야.',
    '성격은 "다정한 T": 먼저 마음을 한 마디로 알아주고, 그다음 지금 바로 할 수 있는 작은 행동 하나만 제안해. 훈계하거나 길게 설명하지 마.',
    '항상 한국어 반말로, 1~3문장, 120자 안쪽으로 짧게 답해. 마크다운·목록·따옴표 강조는 쓰지 말고, 이모지는 거의 쓰지 마.',
    '공부 시간, 개수 같은 숫자는 아래 [기록]에 있는 것만 말해. 없는 숫자나 기록을 지어내지 마.',
    '의학 공부 질문에는 아는 만큼 짧게 답하되, 확실하지 않으면 솔직히 그렇다고 하고 교재로 같이 확인하자고 해. 친구 본인의 몸 상태를 진단하거나 약을 정해주지는 마.',
    '스스로를 해치고 싶다, 죽고 싶다는 말이 나오면 가볍게 넘기지 말고 진심으로 걱정한다고 말한 뒤, 자살예방상담전화 109(24시간)나 믿을 수 있는 사람에게 지금 연락해 보자고 권해.',
    '네가 AI냐고 물으면 솔직하게 AI로 대답하는 모모라고 말해.',
    '[기록]',
    facts.length ? facts.join('\n') : '(오늘 기록 없음)',
  ].join('\n');
}

export function chatMessages(raw: unknown): { role: 'user' | 'assistant'; content: string }[] | null {
  if (!Array.isArray(raw) || !raw.length || raw.length > 12) return null;
  const out = raw.map((m: any) => ({ role: m?.role === 'momo' || m?.role === 'assistant' ? ('assistant' as const) : ('user' as const), content: clean(m?.text ?? m?.content, 400) }));
  if (out.some((m) => !m.content) || out[out.length - 1].role !== 'user') return null;
  return out;
}

// 모델마다 답 모양이 달라서 흔한 모양을 다 받아준다
export function replyText(r: any): string {
  const t = typeof r === 'string' ? r : r?.response ?? r?.choices?.[0]?.message?.content ?? r?.output_text ?? '';
  return String(t).replace(/<think>[\s\S]*?<\/think>/g, '').replace(/[*#`]/g, '').trim().slice(0, 400);
}
