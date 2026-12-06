import { useQuery } from '@tanstack/react-query';

import { chatHistoryApi, type ChatMessage } from '@/apis/chat.api';

export const COUNSEL_HISTORY_QUERY_KEY = ['chat', 'history'] as const;

/** 지난 상담 목록 (S1, S2 헤더) */
export function useCounselHistory() {
  return useQuery({ queryKey: COUNSEL_HISTORY_QUERY_KEY, queryFn: chatHistoryApi.getHistory });
}

/** 지난 상담 대화 전체 (seq 커서로 끝까지 이어 받기, 읽기 전용) */
export function useSessionTranscript(sessionId: number) {
  return useQuery({
    queryKey: ['chat', 'transcript', sessionId],
    enabled: Number.isFinite(sessionId),
    queryFn: async () => {
      const all: ChatMessage[] = [];
      let cursor: number | undefined;
      // ponytail: 끝날 때까지 100개씩 이어 받음. 대화가 아주 길어지면 무한 스크롤로 바꾼다
      for (;;) {
        const page = await chatHistoryApi.getMessages(sessionId, cursor, 100);
        all.push(...page.items);
        if (page.nextCursor == null) return all;
        cursor = page.nextCursor;
      }
    },
  });
}
