/**
 * AI 상담 채팅 mock (백엔드 로그인 연결 전까지 사용).
 * chat.api.ts 의 ChatApi 와 같은 모양으로 응답하고, 앱이 켜져 있는 동안 메시지를 메모리에 쌓는다.
 */
import type { ChatApi, ChatMessage, ChatSession, MainSession } from '@/apis/chat.api';

/** 오늘 날짜의 hh:mm 시각 (ISO 문자열) */
const todayAt = (hours: number, minutes: number) => {
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
};

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

let session: MainSession = {
  id: 1,
  status: 'active',
  sessionType: 'counseling',
  scheduledAt: todayAt(9, 0),
  expiresAt: todayAt(23, 59),
  startedAt: todayAt(9, 12),
  endedAt: null,
  available: true,
};

/** 시안(design/Counsel_chat.png) 대화. 첫 인사는 앱 고정 문구라 여기 없음 */
const messages: ChatMessage[] = [
  { id: 1, seq: 1, role: 'user', content: '그냥 좀 피곤했어요', createdAt: todayAt(9, 13) },
  {
    id: 2,
    seq: 2,
    role: 'assistant',
    content: '많이 지쳤군요.\n어젯밤엔 잘 주무셨어요?',
    expression: 'default',
    createdAt: todayAt(9, 14),
  },
  { id: 3, seq: 3, role: 'user', content: '잠을 거의 못 잤어요', createdAt: todayAt(9, 18) },
  {
    id: 4,
    seq: 4,
    role: 'assistant',
    content: '저런, 무슨 일이 있었어요?',
    expression: 'sad',
    createdAt: todayAt(9, 18),
  },
  { id: 5, seq: 5, role: 'user', content: '삼 일째 못 잤어요', createdAt: todayAt(9, 21) },
  {
    id: 6,
    seq: 6,
    role: 'assistant',
    content: '삼 일째라니, 많이 힘들었겠어요.\n낮에도 졸린가요?',
    expression: 'sad',
    createdAt: todayAt(9, 21),
  },
  { id: 7, seq: 7, role: 'user', content: '삼 일째 못 잤어요', createdAt: todayAt(9, 21) },
  {
    id: 8,
    seq: 8,
    role: 'assistant',
    content: '삼 일째라니, 많이 힘들었겠어요.\n낮에도 졸린가요?',
    expression: 'sad',
    createdAt: todayAt(9, 21),
  },
  { id: 9, seq: 9, role: 'user', content: '삼 일째 못 잤어요', createdAt: todayAt(9, 21) },
  {
    id: 10,
    seq: 10,
    role: 'assistant',
    content: '삼 일째라니, 많이 힘들었겠어요.\n낮에도 졸린가요?',
    expression: 'sad',
    createdAt: todayAt(9, 21),
  },
];

/** 보낸 메시지와 상관없이 돌아가며 답한다 */
const MOCK_REPLIES: { content: string; expression: ChatMessage['expression'] }[] = [
  { content: '그랬군요. 조금 더 이야기해 줄 수 있어요?', expression: 'default' },
  { content: '말해 줘서 고마워요.\n그때 기분은 어땠어요?', expression: 'smile' },
  { content: '충분히 그럴 수 있어요.\n오늘은 스스로를 조금 다독여 줘요.', expression: 'big_smile' },
  { content: '마음이 많이 무거웠겠어요.\n요즘 쉬는 시간은 있었어요?', expression: 'sad' },
];

/** 같은 clientMessageId 재전송 시 같은 답변을 돌려주기 위한 기록 (서버 동작 흉내) */
const repliedByClientId = new Map<string, ChatMessage>();

const nextSeq = () => (messages.length ? messages[messages.length - 1].seq + 1 : 1);

export const mockChatApi: ChatApi = {
  async getMainSession() {
    await delay(300);
    return { ...session };
  },

  async startSession() {
    await delay(300);
    session = { ...session, status: 'active', startedAt: session.startedAt ?? new Date().toISOString() };
    return { ...session };
  },

  async endSession() {
    await delay(200);
    // 목업은 다시 들어와도 이어서 볼 수 있게 상태를 바꾸지 않는다
    const ended: ChatSession = { ...session };
    return ended;
  },

  async getMessages(_sessionId, afterSeq = 0, limit = 100) {
    await delay(300);
    const rest = messages.filter((message) => message.seq > afterSeq);
    const items = rest.slice(0, limit);
    return { items, nextCursor: rest.length > limit ? items[items.length - 1].seq : null };
  },

  async sendMessage(_sessionId, request) {
    const replied = repliedByClientId.get(request.clientMessageId);
    if (replied) return { message: replied, sessionStatus: session.status };

    // LLM 답변 대기 시간 흉내
    await delay(1800 + Math.random() * 1800);

    const userSeq = nextSeq();
    messages.push({
      id: userSeq,
      seq: userSeq,
      role: 'user',
      content: request.content,
      createdAt: new Date().toISOString(),
    });

    const reply = MOCK_REPLIES[Math.floor(userSeq / 2) % MOCK_REPLIES.length];
    const message: ChatMessage = {
      id: userSeq + 1,
      seq: userSeq + 1,
      role: 'assistant',
      content: reply.content,
      expression: reply.expression,
      createdAt: new Date().toISOString(),
    };
    messages.push(message);
    repliedByClientId.set(request.clientMessageId, message);

    return { message, sessionStatus: session.status };
  },
};
