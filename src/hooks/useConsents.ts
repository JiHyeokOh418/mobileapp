import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { getMyConsents, updateMyConsents } from '@/apis/auth.api';

export const CONSENTS_QUERY_KEY = ['consents', 'me'] as const;

/**
 * 내 동의 상태 (GET /consents/me).
 * 다른 계정으로 다시 로그인했을 때 이전 계정의 동의 상태가 보이지 않도록 캐시하지 않는다.
 */
export function useMyConsents() {
  return useQuery({ queryKey: CONSENTS_QUERY_KEY, queryFn: getMyConsents, gcTime: 0 });
}

/**
 * 동의 / 거부 / 철회 (POST /consents/me).
 * 동의에 따라 막히거나 열리는 API 가 여러 화면에 걸쳐 있어(예: 위치정보 → 주변 병원) 성공하면 모든 조회를 다시 불러온다.
 */
export function useUpdateConsents() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateMyConsents,
    onSuccess: (data) => {
      queryClient.setQueryData(CONSENTS_QUERY_KEY, data);
      void queryClient.invalidateQueries({ predicate: (query) => query.queryKey[0] !== CONSENTS_QUERY_KEY[0] });
    },
  });
}
