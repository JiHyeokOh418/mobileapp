import { useCallback, useEffect, useState } from 'react';

import { chatApi, type ChatExpression, type ChatMessage, type ChatSession, type MessageRole } from '@/apis/chat.api';
import { CHAT_GREETING } from '@/components/counsel/chat/chatCopy';
import { canEnterCounsel, getCounselAccess, type CounselAccess } from '@/hooks/useMainSession';

/** 화면에 그리는 말풍선 1개 */
export interface ChatItem {
  key: string;
  role: MessageRole;
  content: string;
  createdAt: string;
  expression?: ChatExpression | null;
}

/** 전송 중이거나 실패한 내 메시지 */
export interface PendingMessage {
  clientMessageId: string;
  content: string;
  createdAt: string;
  status: 'sending' | 'failed';
}

/** unavailable: 세션이 없거나 접속 시간이 아님 (다시 시도해도 소용없으므로 error 와 구분) */
export type ChatLoadState = 'loading' | 'ready' | 'error' | 'unavailable';

const toItem = (message: ChatMessage): ChatItem => ({
  key: `m-${message.id}`,
  role: message.role,
  content: message.content,
  createdAt: message.createdAt,
  expression: message.expression,
});

/** 서버 clientMessageId 는 최대 36자 */
const createClientMessageId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;

/** 커서를 따라 대화 기록을 끝까지 불러온다 */
async function fetchAllMessages(sessionId: number): Promise<ChatMessage[]> {
  const all: ChatMessage[] = [];
  let afterSeq: number | undefined;
  for (;;) {
    const page = await chatApi.getMessages(sessionId, afterSeq);
    all.push(...page.items);
    if (page.nextCursor === null || page.nextCursor === undefined || page.items.length === 0) return all;
    afterSeq = page.nextCursor;
  }
}

/** 메인 세션이 없거나 지금 접속할 수 있는 시간이 아님 (어느 경로로 들어와도 채팅 화면에서 막는다) */
class CounselUnavailableError extends Error {
  constructor(readonly access: CounselAccess) {
    super(`상담에 접속할 수 없습니다: ${access.state}`);
  }
}

/** 메인 세션 확인(필요하면 시작) + 대화 기록 불러오기 */
async function loadChat(): Promise<{ session: ChatSession; history: ChatMessage[] }> {
  // start 가 400(접속 시간 아님·마감)이나 409(이미 진행 중)로 실패하면 일반 로드 실패로 처리한다.
  // 접속 가능 여부를 먼저 확인하므로, 확인과 시작 사이에 마감이 지나는 경우에만 생긴다.
  const main = await chatApi.getMainSession();
  const access = getCounselAccess(main);
  if (!canEnterCounsel(access) || !access.session) throw new CounselUnavailableError(access);

  let session: ChatSession = access.session;
  if (session.status === 'scheduled') session = await chatApi.startSession(session.id);

  const history = await fetchAllMessages(session.id);
  return { session, history };
}

/**
 * AI 상담 대화 상태.
 * - 화면 아래 "현재 대화" = 직전 내 메시지 + 그에 대한 AI 답변, 그 이전은 위쪽 로그
 * - 첫 인사는 서버에 저장되지 않는 고정 메시지로 맨 앞에 붙인다
 */
export function useChatSession() {
  const [session, setSession] = useState<ChatSession | null>(null);
  const [messages, setMessages] = useState<ChatItem[]>([]);
  const [pending, setPending] = useState<PendingMessage | null>(null);
  const [loadState, setLoadState] = useState<ChatLoadState>('loading');
  const [isEnded, setIsEnded] = useState(false);
  /** loadState 가 unavailable 일 때 그 이유 */
  const [unavailableAccess, setUnavailableAccess] = useState<CounselAccess | null>(null);

  const load = useCallback(() => {
    loadChat().then(
      ({ session: loaded, history }) => {
        setSession(loaded);
        setMessages(history.map(toItem));
        setIsEnded(loaded.status !== 'active');
        setUnavailableAccess(null);
        setLoadState('ready');
      },
      (error: unknown) => {
        if (error instanceof CounselUnavailableError) {
          setUnavailableAccess(error.access);
          setLoadState('unavailable');
          return;
        }
        console.warn('[useChatSession] load failed', error);
        setLoadState('error');
      },
    );
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const reload = useCallback(() => {
    setLoadState('loading');
    load();
  }, [load]);

  const deliver = useCallback(
    async (message: PendingMessage) => {
      if (!session) return;
      setPending({ ...message, status: 'sending' });
      try {
        const response = await chatApi.sendMessage(session.id, {
          clientMessageId: message.clientMessageId,
          content: message.content,
        });
        setMessages((prev) => [
          ...prev,
          { key: `local-${message.clientMessageId}`, role: 'user', content: message.content, createdAt: message.createdAt },
          toItem(response.message),
        ]);
        setPending(null);
        if (response.sessionStatus !== 'active') setIsEnded(true);
      } catch (error) {
        console.warn('[useChatSession] send failed', error);
        setPending({ ...message, status: 'failed' });
      }
    },
    [session],
  );

  /** 새 메시지 전송 */
  const send = useCallback(
    (text: string) => {
      const content = text.trim();
      if (!content || pending?.status === 'sending' || isEnded) return;
      deliver({ clientMessageId: createClientMessageId(), content, createdAt: new Date().toISOString(), status: 'sending' });
    },
    [deliver, isEnded, pending],
  );

  /** 실패한 메시지를 같은 clientMessageId 로 다시 보낸다 (서버가 중복 저장하지 않음) */
  const retry = useCallback(() => {
    if (pending?.status === 'failed') deliver(pending);
  }, [deliver, pending]);

  /** 화면을 떠날 때 이탈 종료 통지 (응답은 기다리지 않는다) */
  const leave = useCallback(() => {
    if (session && !isEnded) {
      chatApi.endSession(session.id).catch((error: unknown) => console.warn('[useChatSession] end failed', error));
    }
  }, [isEnded, session]);

  // ---- 화면 배치용으로 나누기 ----
  const items: ChatItem[] = session
    ? [
        {
          key: 'greeting',
          role: 'assistant',
          content: CHAT_GREETING,
          createdAt: session.startedAt ?? new Date().toISOString(),
        },
        ...messages,
      ]
    : [];

  let lastUserIndex = -1;
  for (let i = items.length - 1; i >= 0; i -= 1) {
    if (items[i].role === 'user') {
      lastUserIndex = i;
      break;
    }
  }

  let logItems: ChatItem[];
  let currentUser: ChatItem | null = null;
  let currentAssistant: ChatItem | null = null;

  if (pending) {
    // 보내는 중: 지금까지 대화는 모두 로그로 올리고, 아래에는 내 메시지 + "말 고르는 중…"
    logItems = items;
  } else if (lastUserIndex === -1) {
    // 아직 내가 말하기 전: 첫 인사만 아래에
    logItems = items.slice(0, -1);
    currentAssistant = items[items.length - 1] ?? null;
  } else {
    logItems = items.slice(0, lastUserIndex);
    currentUser = items[lastUserIndex];
    currentAssistant = items[lastUserIndex + 1] ?? null;
  }

  // 마음이 표정은 가장 최근 AI 답변 기준
  let expression: ChatExpression = 'default';
  for (let i = items.length - 1; i >= 0; i -= 1) {
    const candidate = items[i].expression;
    if (items[i].role === 'assistant' && candidate) {
      expression = candidate;
      break;
    }
  }

  return {
    session,
    loadState,
    unavailableAccess,
    isEnded,
    pending,
    logItems,
    currentUser,
    currentAssistant,
    expression,
    send,
    retry,
    reload,
    leave,
  };
}
