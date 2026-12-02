import { useQuery } from '@tanstack/react-query';

import { bagApi } from '@/apis/bag.api';

export const BAG_QUERY_KEY = ['myroom', 'bag'] as const;

/** 가방 조회 (GET /myroom/bag). 구매·아이템 사용 후 BAG_QUERY_KEY 를 invalidate 해서 갱신한다 */
export function useBagQuery() {
  return useQuery({ queryKey: BAG_QUERY_KEY, queryFn: bagApi.getBag });
}
