import { useQuery } from '@tanstack/react-query';

import { chatApi, type MainSession } from '@/apis/chat.api';

export const MAIN_SESSION_QUERY_KEY = ['chat', 'sessions', 'main'] as const;

/**
 * 메인 상담 세션에 지금 들어갈 수 있는지.
 * - active   : 진행 중 (이어서 대화)
 * - open     : 예정 세션이고 접속 시간대 안 (시작 가능)
 * - notYet   : 예정 세션인데 아직 시작 시각 전
 * - expired  : 예정 세션인데 마감이 지남 (화면을 오래 띄워 둔 경우)
 * - none     : 진행 중·예정 세션 없음
 */
export type CounselAccess =
  | { state: 'active' | 'open' | 'notYet' | 'expired'; session: MainSession }
  | { state: 'none'; session: null };

/**
 * GET /chat/sessions/main 응답으로 접속 가능 여부를 판단한다.
 * 서버 available 을 따르되, 응답을 받은 뒤 시간이 지났을 수 있으므로 마감 시각은 다시 확인한다.
 */
export function getCounselAccess(session: MainSession | null, now: Date = new Date()): CounselAccess {
  if (!session) return { state: 'none', session: null };
  if (session.status === 'active') return { state: 'active', session };
  if (session.status !== 'scheduled') return { state: 'none', session: null };

  const isExpired = !!session.expiresAt && now >= new Date(session.expiresAt);
  if (isExpired) return { state: 'expired', session };
  if (session.available) return { state: 'open', session };

  const isBeforeStart = !!session.scheduledAt && now < new Date(session.scheduledAt);
  return { state: isBeforeStart ? 'notYet' : 'expired', session };
}

/** 지금 채팅 화면에 들어갈 수 있는 상태인지 */
export const canEnterCounsel = (access: CounselAccess) => access.state === 'active' || access.state === 'open';

/** 상담 메인 세션 (GET /chat/sessions/main). 응답이 null 이면 예정된 세션이 없다는 뜻 */
export function useMainSession() {
  return useQuery({ queryKey: MAIN_SESSION_QUERY_KEY, queryFn: chatApi.getMainSession });
}
