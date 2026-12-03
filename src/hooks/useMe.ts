import { useQuery } from '@tanstack/react-query';

import { userApi } from '@/apis/user.api';

export const ME_QUERY_KEY = ['users', 'me'] as const;

/**
 * 내 정보 (GET /users/me). 홈의 전체 포인트(pointBalance)는 이 값을 쓴다.
 * 포인트가 바뀌는 곳(구매·미션 완료 등)에서 ME_QUERY_KEY 를 갱신하면 홈에 반영된다.
 */
export function useMe() {
  return useQuery({ queryKey: ME_QUERY_KEY, queryFn: userApi.getMe });
}
