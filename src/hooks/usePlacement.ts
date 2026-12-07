import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { ApiError } from '@/apis/client';
import { placementApi, type Placement, type PlacementRequest } from '@/apis/placement.api';
import { getFurnitureKey } from '@/components/item/itemAssets';
import type { FurniturePlacement } from '@/components/myroom/furnitureAssets';
import { BAG_QUERY_KEY } from '@/hooks/useBag';

export const PLACEMENTS_QUERY_KEY = ['myroom', 'placements'] as const;

/** 배치한 가구 목록 (GET /myroom/placements) */
export function usePlacementsQuery() {
  return useQuery({ queryKey: PLACEMENTS_QUERY_KEY, queryFn: placementApi.getPlacements });
}

/**
 * 가구 놓기·위치 바꾸기 (PUT /myroom/placements).
 * 성공하면 배치 목록과 가방(놓았는지 표시)을 다시 불러온다.
 */
export function usePlaceFurnitureMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: PlacementRequest) => placementApi.place(request),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: PLACEMENTS_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: BAG_QUERY_KEY });
    },
  });
}

/** 서버 배치를 그리기용 배치로 바꾼다. 앱에 에셋이 없는 가구는 뺀다 */
export function toFurniturePlacements(placements: Placement[]): FurniturePlacement[] {
  return placements.flatMap((placement) => {
    const key = getFurnitureKey(placement.itemId);
    return key ? [{ key, x: placement.x, y: placement.y }] : [];
  });
}

/** 배치 실패 문구. 서버가 이유를 알려 주는 경우(범위·겹침 422, 못 놓는 아이템 400, 없는 아이템 403)는 그대로 보여 준다 */
export function getPlacementErrorMessage(error: unknown, fallback = '놓지 못했어요. 잠시 후 다시 시도해 주세요.'): string {
  if (error instanceof ApiError && [400, 403, 422].includes(error.status)) return error.detail;
  return fallback;
}
