import { useInfiniteQuery, useQuery } from '@tanstack/react-query';

import { pointsApi, type PointHistoryTab } from '@/apis/points.api';

export const POINT_SUMMARY_QUERY_KEY = ['points', 'summary'] as const;

/**
 * 내 포인트 요약 (GET /points). 홈·마이룸·포인트샵의 보유 포인트는 모두 이 값을 쓴다.
 * 포인트가 바뀌는 곳(구매 등)에서 POINT_SUMMARY_QUERY_KEY 를 갱신하면 모든 화면에 반영된다.
 */
export function usePointSummary() {
  return useQuery({ queryKey: POINT_SUMMARY_QUERY_KEY, queryFn: pointsApi.getSummary });
}

/** 포인트 내역 (최신순, 아래로 내리면 더 불러오기) */
export function usePointHistories(type: PointHistoryTab) {
  return useInfiniteQuery({
    queryKey: [...POINT_SUMMARY_QUERY_KEY, 'histories', type],
    initialPageParam: undefined as number | undefined,
    queryFn: ({ pageParam }) => pointsApi.getHistories(type, pageParam),
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
}
