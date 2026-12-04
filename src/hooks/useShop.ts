import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { PointSummary } from '@/apis/points.api';
import { shopApi, type PurchaseRequest, type ShopResponse } from '@/apis/shop.api';
import { BAG_QUERY_KEY } from '@/hooks/useBag';
import { COLLECTION_QUERY_KEY } from '@/hooks/useCollection';
import { ME_QUERY_KEY } from '@/hooks/useMe';
import { POINT_SUMMARY_QUERY_KEY } from '@/hooks/usePoints';

export const SHOP_QUERY_KEY = ['myroom', 'shop'] as const;

/** 상점 조회 (GET /myroom/shop) */
export function useShopQuery() {
  return useQuery({ queryKey: SHOP_QUERY_KEY, queryFn: shopApi.getShop });
}

/**
 * 아이템 구매 (POST /myroom/shop/purchase).
 * 성공하면 응답의 잔액을 포인트 요약(홈·마이룸·상점 공용)과 상점 캐시에 바로 반영하고,
 * 보유 개수·소유 여부, 포인트 요약, 가방은 다시 불러와 서버 값과 맞춘다.
 */
export function usePurchaseMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: PurchaseRequest) => shopApi.purchase(request),
    onSuccess: (result) => {
      queryClient.setQueryData<PointSummary>(POINT_SUMMARY_QUERY_KEY, (prev) =>
        prev ? { ...prev, pointBalance: result.pointBalance } : prev,
      );
      queryClient.setQueryData<ShopResponse>(SHOP_QUERY_KEY, (prev) =>
        prev ? { ...prev, pointBalance: result.pointBalance } : prev,
      );
      void queryClient.invalidateQueries({ queryKey: POINT_SUMMARY_QUERY_KEY });
      // 홈의 전체 포인트는 내 정보(pointBalance)를 쓴다
      void queryClient.invalidateQueries({ queryKey: ME_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: SHOP_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: BAG_QUERY_KEY });
      // 처음 산 간식은 간식 도감에 등록된다
      void queryClient.invalidateQueries({ queryKey: COLLECTION_QUERY_KEY });
    },
  });
}
