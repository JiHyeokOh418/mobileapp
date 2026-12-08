import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { ApiError } from '@/apis/client';
import { characterApi, type CharacterPosition } from '@/apis/character.api';
import { placementApi, type Placement, type PlacementRequest } from '@/apis/placement.api';
import { getFurnitureKey } from '@/components/item/itemAssets';
import type { FurniturePlacement } from '@/components/myroom/furnitureAssets';
import { BAG_QUERY_KEY } from '@/hooks/useBag';
import { CHARACTER_QUERY_KEY } from '@/hooks/useCharacter';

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

/**
 * 가구 배치 해제 (DELETE /myroom/placements/{item_id}) → 방에서 사라지고 가방에 다시 보인다.
 * 이미 놓여 있지 않은 경우(404)도 결과는 같으므로 성공·실패와 상관없이 배치·가방을 다시 불러온다.
 */
export function useRemoveFurnitureMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (itemId: number) => placementApi.remove(itemId),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: PLACEMENTS_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: BAG_QUERY_KEY });
    },
  });
}

/** 마음이 위치 변경 (PUT /myroom/character/position). 성공하면 캐릭터(위치 포함)를 다시 불러온다 */
export function useMoveCharacterMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (position: CharacterPosition) => characterApi.moveCharacter(position),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CHARACTER_QUERY_KEY });
    },
  });
}

/** 배치 해제 실패가 "이미 놓여 있지 않음(404)"이면 사용자에게 알릴 필요가 없다 */
export function isAlreadyRemovedError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 404;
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
