/**
 * AI 상담 채팅 API (.claude/rule/backend_api.md [chat]).
 */
import { apiRequest } from '@/apis/client';

export type ChatSessionStatus = 'scheduled' | 'active' | 'ended' | 'abandoned' | 'missed' | 'cancelled';
/**
 * 서버 chat_sessions.session_type
 * - morning·lunch·evening·night: 하루 4번 시간대 세션 / assessment: 척도 검사(PHQ-9, 저녁 시간대)
 * - intake: 초진 전 사전 문진 / counseling: 예전 하루 1회 상담 (서버에서 제거 예정)
 */
export type ChatSessionType = 'morning' | 'lunch' | 'evening' | 'night' | 'assessment' | 'intake' | 'counseling';
export type MessageRole = 'user' | 'assistant';
export type ChatExpression = 'default' | 'smile' | 'big_smile' | 'sad';

export interface ChatSession {
  id: number;
  status: ChatSessionStatus;
  sessionType: ChatSessionType;
  scheduledAt?: string | null;
  expiresAt?: string | null;
  startedAt?: string | null;
  endedAt?: string | null;
}

export interface MainSession extends ChatSession {
  /** 지금 접속(시작)할 수 있는지 */
  available: boolean;
}

export interface ChatMessage {
  id: number;
  seq: number;
  role: MessageRole;
  content: string;
  expression?: ChatExpression | null;
  createdAt: string;
}

export interface MessageList {
  items: ChatMessage[];
  /** null 이면 마지막 페이지 */
  nextCursor?: number | null;
}

export interface SendMessageRequest {
  /** 재전송 시 같은 값을 쓰면 서버가 이미 만든 답변을 돌려준다 (최대 36자) */
  clientMessageId: string;
  content: string;
  inputType?: 'text' | 'voice';
}

export interface SendMessageResponse {
  /** AI 답변 */
  message: ChatMessage;
  /** ended 면 이번 턴으로 상담이 끝남 */
  sessionStatus: ChatSessionStatus;
}

export interface ChatApi {
  getMainSession: () => Promise<MainSession | null>;
  startSession: (sessionId: number) => Promise<ChatSession>;
  /**
   * 첫 인사 (AI가 먼저 말을 건다). 대화가 비어 있을 때 부른다.
   * - 여러 번 불러도 같은 인사를 돌려준다. 사용자가 먼저 말한 세션이면 null
   * - 서버가 LLM 실패 시 고정 인사로 대신하므로 502는 없다.
   */
  openSession: (sessionId: number) => Promise<ChatMessage | null>;
  endSession: (sessionId: number) => Promise<ChatSession>;
  getMessages: (sessionId: number, afterSeq?: number, limit?: number) => Promise<MessageList>;
  sendMessage: (sessionId: number, request: SendMessageRequest) => Promise<SendMessageResponse>;
}

export const chatApi: ChatApi = {
  getMainSession: () => apiRequest<MainSession | null>('/chat/sessions/main'),
  startSession: (sessionId) => apiRequest<ChatSession>(`/chat/sessions/${sessionId}/start`, { method: 'POST' }),
  openSession: (sessionId) => apiRequest<ChatMessage | null>(`/chat/sessions/${sessionId}/opening`, { method: 'POST' }),
  endSession: (sessionId) => apiRequest<ChatSession>(`/chat/sessions/${sessionId}/end`, { method: 'POST' }),
  getMessages: (sessionId, afterSeq, limit = 100) =>
    apiRequest<MessageList>(`/chat/sessions/${sessionId}/messages`, { query: { afterSeq, limit } }),
  sendMessage: (sessionId, request) =>
    apiRequest<SendMessageResponse>(`/chat/sessions/${sessionId}/messages`, { method: 'POST', body: request }),
};


/** 상담이 끝난 이유: completed 만 끝까지 마친 상담, 나머지는 '중간 종료' */
export type ChatEndReason = 'user' | 'completed' | 'timeout' | 'safety';

export interface PastSession extends Omit<ChatSession, 'sessionType'> {
  /** 서버 값: morning·lunch·evening·night·assessment·intake·counseling */
  sessionType: string;
  endReason?: ChatEndReason | null;
}

/**
 * 지난 상담 기록 (S1·S2).
 * - history: 페이지 나누기 없이 전체 목록, 최근 시작 순
 */
export const chatHistoryApi = {
  getHistory: () => apiRequest<PastSession[]>('/chat/sessions/history'),
  getMessages: chatApi.getMessages,
};
