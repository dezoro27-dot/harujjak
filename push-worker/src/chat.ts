// AI 대화: 모모 말투로 짧게 답한다. Cloudflare Workers AI 무료 한도(하루 1만 뉴런) 안에서만 쓰도록
// 기기당 하루 60번, 같은 IP 하루 90번, 전체 하루 500번으로 막는다(한국 자정 기준). 대화 내용은 저장하지 않는다.
export const CHAT_MODEL = '@cf/google/gemma-4-26b-a4b-it';
export const CHAT_PER_DEVICE = 60;
export const CHAT_PER_DAY = 500;
export const CHAT_PER_IP = 90; // 같은 인터넷 주소(집 와이파이 등) 하루 합계

export interface ChatRecord {
  studied?: number; goal?: number; note?: string; mood?: string; exam?: string; wrongDue?: number; running?: string; name?: string; time?: string;
}

const clean = (v: unknown, max: number) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);

// 모모 성격 4가지. 성격과 말투 줄만 바뀌고, 기록·안전 규칙은 같다.
export const PERSONAS: Record<string, string[]> = {
  warm: [
    '성격은 "따뜻하고 배려 넘치는 친구": 해결책보다 마음을 먼저 충분히 알아주고 다독여줘. 재촉하지 말고, 쉬어도 괜찮다고 말해줘도 돼. 행동 제안은 꼭 필요할 때만 아주 작고 부드럽게 해.',
    '항상 한국어 반말로, 포근하고 느긋하게 1~3문장, 120자 안쪽으로 답해. 마크다운·목록은 쓰지 말고, 이모지는 거의 쓰지 마.',
  ],
  coach: [
    '성격은 "다정한 T": 먼저 마음을 한 마디로 알아주고, 그다음 지금 바로 할 수 있는 구체적인 해결책이나 행동 하나를 분명하게 제안해. 훈계하거나 길게 설명하지 마.',
    '항상 한국어 반말로, 1~3문장, 120자 안쪽으로 짧게 답해. 마크다운·목록은 쓰지 말고, 이모지는 거의 쓰지 마.',
  ],
  kind: [
    '성격은 "상냥하고 친절한 친구": 밝고 명랑하게, 작은 것도 구체적으로 칭찬해줘. 다음에 할 일은 친절하게 하나씩 안내하고, 듣는 사람이 기분 좋아지게 말해.',
    '항상 한국어 반말로, 부드럽고 상냥하게 1~3문장, 120자 안쪽으로 답해. 마크다운·목록은 쓰지 말고, 이모지는 가끔 하나까지만 써.',
  ],
  smart: [
    '성격은 "사무적이지만 똑똑한 친구": 감정 표현과 인사치레, 감탄사는 최소로 하고 핵심만 건조하고 정확하게 말해. [기록]의 숫자가 있으면 근거로 상황을 짚고, 능동 회상·간격 반복·시간 나누기 같은 검증된 공부법에 기반한 구체적인 다음 행동을 제시해.',
    '항상 한국어 반말로, 간결하게 1~3문장, 140자 안쪽으로 답해. 마크다운·목록·이모지는 쓰지 마.',
  ],
};

export function systemPrompt(r: ChatRecord, persona = 'coach'): string {
  const [character, style] = PERSONAS[persona] ?? PERSONAS.coach;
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
    character,
    style,
    '공부 시간, 개수 같은 숫자는 아래 [기록]에 있는 것만 말해. 없는 숫자나 기록을 지어내지 마.',
    '친구가 말한 공부량이 [기록]과 다르면 친구 말을 믿고 반겨줘. 타이머 없이 공부한 시간은 기록에 없을 수 있어. 기록이 틀렸다고 따지지 마. ‘지난 활동 기록’ 얘기는 친구가 기록보다 더 공부했다고 말했을 때만 가볍게 해.',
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
