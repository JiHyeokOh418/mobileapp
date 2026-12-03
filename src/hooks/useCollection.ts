import { useQuery } from '@tanstack/react-query';

import { collectionApi } from '@/apis/collection.api';

/**
 * 도감 쿼리 키 공통 접두사. 꽃 만개·표정 변화·간식 구매/사용처럼 도감이 바뀌는 곳에서
 * 이 키로 invalidate 하면 세 도감이 모두 다시 불러와진다.
 */
export const COLLECTION_QUERY_KEY = ['myroom', 'collections'] as const;

/** 꽃 도감 (GET /myroom/collections/flowers) */
export function useFlowerCollection() {
  return useQuery({ queryKey: [...COLLECTION_QUERY_KEY, 'flowers'], queryFn: collectionApi.getFlowers });
}

/** 표정 도감 (GET /myroom/collections/expressions) */
export function useExpressionCollection() {
  return useQuery({ queryKey: [...COLLECTION_QUERY_KEY, 'expressions'], queryFn: collectionApi.getExpressions });
}

/** 간식 도감 (GET /myroom/collections/snacks) */
export function useSnackCollection() {
  return useQuery({ queryKey: [...COLLECTION_QUERY_KEY, 'snacks'], queryFn: collectionApi.getSnacks });
}
